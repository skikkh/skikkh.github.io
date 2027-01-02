// トイレ6の室内。個室、木の楔、丸太、流し台、三段の丸い鏡、小便器の列、床の矢印（トイレ担当W）。
// 位置は TOTO（トートー）の納入事例2585の平面図（1画素=2.48cm）、高さと幅は同じ事例の「洗面コーナー」
// の写真（1区画 .935m を物差しにした）、形は建築映像 7dlElxq2uVA の48〜66秒（別のカメラ）から測った。写真は貼らない。
import * as T from './lib/three.module.min.js'
import {letterSheet,picto} from './ext-common-l-print.js'
const ply=0xcab291,pin=0xc99d70,jamb=0xa97a52,log=0xb98c66,slabWood=0xc4c0af,rail=0x6a2420,steel=0xc6c8c7,white=0xeceae5
const sage=0xa3a892,tile=0x24372e,grey=0xb4a994
// 平面図の画素 [u,v] → 棟の座標
const plan=(u,v)=>[-1.196+.05785*(u-340),-6.735+.0581*(v-329)]
// 図の間仕切りの線。戸口は南の列が北向き、北の列が南向き。
const south=[340.4,362.7,379.3,395.1,411.8,428,444.5,460.5,476.8,492.6,509.4,525.2,541.5,557.7,573.5,589.7,606.5]
const north=[379.3,395.1,411.8,428,444.5,460.5,476.8,492.6,509.4,525.2,541.5,557.7,573.5,589.7,606,626.5,646]
const gaps=[403.4,467.3,531.6,596.4]
// 天井は階段の裏に沿って東へ上がる。踊り場の下だけゆるくなる。
const raftTone=0xb07f52
const slope=[[-1.2,2.41],[2.9,3.58],[5.4,3.80],[18.6,7.54]]
export const ceiling=x=>{for(let i=1;i<slope.length;i++){const [a,b]=slope[i-1],[c,d]=slope[i];if(x<=c||i===slope.length-1)return b+(d-b)*(x-a)/(c-a)}}
const lit='灯の下',cedar='室内の杉',beamKind='梁',floorTone=0x8d938d,board=[0xc39b70,0xbc9368,0xcaa278,0xb88f64,0xc79e74]
// 東の斜めの内壁の面（棟の元の形から測った）
const xe=z=>15.93-.2405*(z-3.2)
const H=2.48,open=2.155,rows=[.15,.69,1.23,1.775,2.33]
export function roomFittings(kit,{world,pt,urinal,frame}){
  const {strip,pipe,surface,slab,collide}=kit
  const top=x=>Math.min(H,ceiling(x)-.015)
  const W=(x,z)=>world(x,z)
  const wall=(x0,z0,x1,z1,y0,y1,w,col,stop=false,kind=lit)=>strip(W(x0,z0),W(x1,z1),y0,y1,w,col,kind,stop)
  // 板の角を留める木の楔。板の面から前へ出る。
  const wedge=(x,y,z,s,w=.05)=>wall(x-w/2,z+.022*s,x+w/2,z+.022*s,y-.02,y+.02,.044,pin)
  const loop=(pts,rings,col)=>{const n=rings,f=[];for(let j=0;j<pts.length/n-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;f.push(a,a+n,b,b,a+n,b+n)}surface(pts,f,col,lit)}
  // 便器。背の箱と、前に丸い座。s は背から前への向き。
  function bowl(x,z,s){
    const at=(a,d,y)=>pt(x+a*s,y,z+d*s),m=16
    const ring=(y,w,d0,d1)=>Array.from({length:m},(_,i)=>{const t=i*2*Math.PI/m,e=q=>Math.sign(q)*Math.abs(q)**.8;return at(w*e(Math.cos(t)),(d0+d1)/2+(d1-d0)/2*e(Math.sin(t)),y)})
    loop([[.008,.125,.05,.55],[.18,.13,.05,.58],[.30,.165,.04,.66],[.385,.182,.04,.70],[.425,.186,.16,.71],[.435,.178,.17,.70],[.435,.118,.27,.62],[.36,.105,.29,.60],[.24,.06,.34,.48],[.238,.002,.40,.41]].flatMap(r=>ring(...r)),m,white)
    wall(x-.21,z+.09*s,x+.21,z+.09*s,.40,.79,.17,white);wall(x-.218,z+.092*s,x+.218,z+.092*s,.79,.825,.188,white)
    wall(x-.19,z+.20*s,x+.19,z+.20*s,.40,.475,.09,white)
    collide(W(x,z+.08*s),W(x,z+.50*s),.32)
  }
  // 個室の列。front=戸のある面、back=奥の壁。開いた戸は内へ振れて、間仕切りに沿う。
  function row(edges,vf,vb){
    const zf=plan(0,vf)[1],zb=plan(0,vb)[1],s=zb>zf?-1:1,X=edges.map(u=>plan(u,0)[0]),end=X.length-1 // s: 奥から前への向き
    wall(X[0],zb-.03*s,X[end],zb-.03*s,.0,H,.06,ply,true);wall(X[0],zb+.004*s,X[end],zb+.004*s,.012,H-.02,.010,sage);wall(X[0],zb+.012*s,X[end],zb+.012*s,.012,1.02,.010,tile)
    X.forEach((x,k)=>{
      wall(x,zb,x,zf-.04*s,.0,top(x),.05,k%end?sage:ply,true);wall(x,zb,x,zf-.05*s,.012,1.02,.062,k%end?tile:ply)
      const a=k?x-.155:x-.03,b=k<end?x+.155:x+.03
      wall(a,zf,b,zf,.006,top(a),.036,ply,true)
      for(const y of rows){if(k)wedge(a+.012,y,zf+.018*s,s);if(k<end)wedge(b-.012,y,zf+.018*s,s)}
      if(k===end)return
      const q=X[k+1]-.155,w=q-b
      wall(b,zf,q,zf,open,top((b+q)/2),.036,ply);wall(b+.0015,zf+.019*s,b+.0045,zf+.019*s,.006,H,.003,0x54473a);wall(q-.0045,zf+.019*s,q-.0015,zf+.019*s,.006,H,.003,0x54473a)
      for(const x of [b+w*.24,q-w*.24])wedge(x,open+.022,zf+.018*s,s)
      wedge((b+q)/2,H+.012,zf+.012*s,s)
      wall(b+.0125,zf-.055*s,b+.0125,zf-.018*s,.006,open,.025,jamb,false,cedar);wall(q-.035,zf-.055*s,q-.035,zf-.018*s,.006,open,.07,jamb,false,cedar);wall(b,zf-.036*s,q,zf-.036*s,open-.03,open,.036,jamb,false,cedar)
      // 戸。写真では、使っていない個室はどれも内へ開いている。
      const L=w-.10,h=[q-.075,zf-.07*s],t=1.42,e=[h[0]-L*Math.cos(t),h[1]-L*Math.sin(t)*s]
      wall(h[0],h[1],e[0],e[1],.03,open-.035,.034,ply)
      const n=[h[0]-(L-.06)*Math.cos(t),h[1]-(L-.06)*Math.sin(t)*s];pipe(pt(n[0]-.075,1.0,n[1]),pt(n[0]+.05,1.0,n[1]),.011,steel,'鋼板',8);pipe(pt(n[0]-.075,.98,n[1]),pt(n[0]-.075,1.02,n[1]),.018,steel,'鋼板',10)
      const m=(x+X[k+1])/2;bowl(m,zb+.02*s,s)
      // 右の間仕切りの、操作盤、紙巻き、箱
      const g=x+.036
      wall(g+.008,zb+.62*s,g+.008,zb+.86*s,1.05,1.16,.016,0xd6d5cf);pipe(pt(g+.055,.86,zb+.66*s),pt(g+.055,.86,zb+.80*s),.052,white,lit,12);wall(g+.045,zb+.64*s,g+.045,zb+.82*s,.885,.915,.09,steel,false,'鋼板')
      wall(g+.05,zb+.36*s,g+.05,zb+.60*s,.30,.66,.10,0xc9c8c2)
    })
  }
  row(south,462,494.5);row(north,398.5,365.5)
  // 小便器の壁。下は濃い緑のタイル、上は灰みの塗り。
  const [ua,uz]=plan(359.5,359.9),[ub]=plan(655,359.9),depth=.0581*(365.5-359.9)-.03
  wall(ua,uz+depth/2,ub,uz+depth/2,0,H,depth,grey,true);wall(ua,uz-.004,ub,uz-.004,.012,1.16,.012,tile)
  wall(ua,uz,ua,plan(0,349)[1],0,H,.05,ply,true)
  const at=(d,y,r)=>pt(d,y,uz-.010-r)
  for(let k=0;k<20;k++){const x=plan(369.6+14.17*k,0)[0];urinal(at,x);collide(W(x-.17,uz-.2),W(x+.17,uz-.2),.38)}
  frame(at,plan(369.6+14.17*19,0)[0])
  // 丸太の柱。流し台の間と、両側の列の奥。
  for(const u of gaps)for(const [v,r]of [[368.5,.13],[430,.165],[491.5,.13]]){
    const [x,z]=plan(u,v),h=ceiling(x)
    pipe(pt(x,.0,z),pt(x+.006,h*.5,z),r*1.03,log,cedar,18);pipe(pt(x+.006,h*.5,z),pt(x,h-.29,z),r*.97,log,cedar,18)
    collide(W(x-.02,z),W(x+.02,z),r*2)
  }
  // 流し台。端の波打つ厚い板に、銀色の溝。赤い梁に載る。
  const zc=plan(0,430)[1],wave=(x,k)=>.012*Math.sin(x*2.3+k*2.1)+.009*Math.sin(x*6.1+k*4.7)
  function counter(u0,u1,taps){
    const [a]=plan(u0,0),[b]=plan(u1,0),half=.30,ta=a+.27,tb=b-.27,tw=.115,y0=.755,y1=.80
    const side=(k,x0,x1)=>Array.from({length:Math.ceil((x1-x0)/.12)+1},(_,i,)=>{const n=Math.ceil((x1-x0)/.12),x=x0+(x1-x0)*i/n;return [x,zc+k*(half+wave(x,k))]})
    const put=pts=>slab(pts.map(([x,z])=>W(x,z)),y0,y1,slabWood,lit)
    for(const k of [-1,1]){put([...side(k,a,b),[b,zc+k*tw],[a,zc+k*tw]])}
    wall(a,zc,ta,zc,y0,y1,tw*2,slabWood);wall(tb,zc,b,zc,y0,y1,tw*2,slabWood)
    wall(ta,zc,tb,zc,.665,.672,tw*2,0x9fa3a2,false,'鋼板')
    for(const k of [-1,1])wall(ta,zc+k*(tw-.004),tb,zc+k*(tw-.004),.67,.795,.008,0xaeb2b0,false,'鋼板')
    for(const x of [ta+.004,tb-.004])wall(x,zc-tw,x,zc+tw,.67,.795,.008,0xaeb2b0,false,'鋼板')
    collide(W(a+.02,zc),W(b-.02,zc),half*2)
    taps.forEach(([u,k])=>{
      const x=plan(u,0)[0],z=zc+k*.195
      // 斜めに立つ太い水栓と、その脇に鏡の柱
      pipe(pt(x,y1,z),pt(x,y1+.008,z),.031,steel,'鋼板',14);pipe(pt(x,y1,z),pt(x,y1+.135,z-k*.018),.022,steel,'鋼板',14);pipe(pt(x,y1+.125,z-k*.004),pt(x,y1+.195,z-k*.105),.021,steel,'鋼板',14)
      const m=x+.165;pipe(pt(m,y1,z),pt(m,2.12,z),.0125,steel,'鋼板',10);pipe(pt(m,y1,z),pt(m,y1+.01,z),.026,steel,'鋼板',12)
      for(const y of [1.244,1.512,1.78])pipe(pt(m,y,z+.016),pt(m,y,z+.022),.134,0x85745f,lit,28)
      // 床へ下りる管と、丸く曲げた排水
      const p=x-.01,zl=zc+k*.10
      pipe(pt(p,.0,zl),pt(p,.70,zl),.016,steel,'鋼板',10);pipe(pt(p,.0,zl),pt(p,.02,zl),.042,steel,'鋼板',14);pipe(pt(p,.50,zl),pt(p,.53,zl),.026,steel,'鋼板',12)
      let last;for(let i=0;i<=12;i++){const t=i*Math.PI/6,q=pt(p-.055+.055*Math.cos(t),.445+.055*Math.sin(t),zl);if(last)pipe(last,q,.014,steel,'鋼板',8);last=q}
    })
  }
  counter(374.5,400.2,[[387.5,-1]])
  for(const g of [0,1,2])counter(gaps[g]+3.4,gaps[g+1]-3.2,[[gaps[g]+16.4,g%2?1:-1],[gaps[g]+32.4,g%2?-1:1],[gaps[g]+48.6,g%2?1:-1]])
  counter(gaps[3]+3.4,625.6,[[612.5,1]])
  // 台の下を通る赤い鋼の梁と、柱の脇の赤い平板
  const [ra]=plan(376,0),[rb]=plan(624,0)
  for(const k of [-1,1]){
    wall(ra,zc+k*.215,rb,zc+k*.215,.655,.755,.012,rail);wall(ra,zc+k*.185,rb,zc+k*.185,.745,.755,.07,rail);wall(ra,zc+k*.185,rb,zc+k*.185,.655,.665,.07,rail)
    for(let x=ra+.1;x<rb;x+=.30)pipe(pt(x,.705,zc+k*.22),pt(x,.705,zc+k*.227),.010,0x8b5a52,'普通',8)
  }
  // 斜めの東の壁に沿う木の長椅子
  {const z=plan(0,465)[1],x=xe(z)-.24,d=[-.234,.972],L=.8
    const e=l=>[x+d[0]*l,z+d[1]*l];strip(W(...e(-L)),W(...e(L)),.40,.44,.30,jamb,lit,true)
    for(const l of [-.68,.68])strip(W(...e(l-.02)),W(...e(l+.02)),0,.40,.26,jamb,lit)}
  shell()
  // 天井、壁、床。壁は縦張りの板で、.51mごとに木の楔の列が並ぶ。
  function shell(){
    const z0=-6.70,z1=5.33,quad=(q,col,kind=lit)=>surface(q.map(p=>pt(...p)),[0,1,2,0,2,3,0,2,1,0,3,2],col,kind)
    slab([[-1.16,z0],[xe(z0),z0],[xe(z1),z1],[14.25,z1],[14.25,2.9],[-1.16,2.9]].map(([x,z])=>W(x,z)),.002,.013,floorTone,lit)
    const tone=k=>board[(k*7+(k*k)%3)%5]
    const cut=[slope[0],slope[1],slope[2],[14.4,ceiling(14.4)],slope[3]]
    // 天井板は東西に通る。太い垂木の間に4枚、柱の列の真上だけ2枚。動画 qvFlaQgzdSA の撮影位置を解いて測った。
    const mid=plan(0,430)[1],raft=[];for(let k=-7;k<8;k++)raft.push(mid+(k<0?-.26+.86*(k+1):.26+.86*k))
    const zs=raft.filter(z=>z>z0+.03&&z<z1-.03),bays=[z0,...zs,z1]
    for(let k=0,c=0;k+1<bays.length;k++){
      const lo=bays[k],hi=bays[k+1],m=Math.max(1,Math.round((hi-lo)/.22)),w=(hi-lo)/m
      for(let j=0;j<m;j++,c++){const z=lo+j*w,e=z+w-.004,q=(z+e)/2
        for(let i=1;i<cut.length;i++){const a=Math.max(cut[i-1][0],-1.16),b=Math.min(cut[i][0],xe(q));if(b<=a)continue;quad([[a,ceiling(a),z],[b,ceiling(b),z],[b,ceiling(b),e],[a,ceiling(a),e]],tone(c+i*3),cedar)}
        // 継ぎ目を押さえる木の楔。垂木に当たる所には無い。
        if(j)for(let x=-.86;x<xe(z)-.1;x+=.545){const y=ceiling(x);wall(x-.024,z,x+.024,z,y-.034,y+.002,.045,pin)}}
    }
    for(const z of zs)for(let i=1;i<cut.length;i++){const a=Math.max(cut[i-1][0],-1.15),b=Math.min(cut[i][0],xe(z));if(b<=a)continue
      const Y=x=>ceiling(x),f=(p,q,r,t)=>quad([p,q,r,t],raftTone,beamKind),D=.12,h=.045
      f([a,Y(a)-D,z-h],[b,Y(b)-D,z-h],[b,Y(b)-D,z+h],[a,Y(a)-D,z+h]);for(const o of [-h,h])f([a,Y(a)-D,z+o],[b,Y(b)-D,z+o],[b,Y(b),z+o],[a,Y(a),z+o])}
    quad([[-1.16,ceiling(-1.16)+.012,z0],[2.9,ceiling(2.9)+.012,z0],[2.9,ceiling(2.9)+.012,z1],[-1.16,ceiling(-1.16)+.012,z1]],0x4a3524);quad([[2.9,ceiling(2.9)+.012,z0],[5.4,ceiling(5.4)+.012,z0],[5.4,ceiling(5.4)+.012,z1],[2.9,ceiling(2.9)+.012,z1]],0x4a3524)
    quad([[5.4,ceiling(5.4)+.012,z0],[xe(z0),ceiling(xe(z0))+.012,z0],[xe(z1),ceiling(xe(z1))+.012,z1],[5.4,ceiling(5.4)+.012,z1]],0x4a3524)
    // 壁板。a から b へ、面の向きは部屋の側。n は部屋への向き。
    const planks=(a,b,n,low,high,skip)=>{
      const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],at=(l,y,o=0)=>[a[0]+u[0]*l+n[0]*o,y,a[1]+u[1]*l+n[1]*o]
      for(let k=0,l=0;l<L-.02;k++,l+=.224){const e=Math.min(l+.2195,L),y0=low((l+e)/2),h=l=>high(at(l,0)[0],at(l,0)[2]);if(skip&&skip((l+e)/2))continue
        quad([at(l,y0),at(e,y0),at(e,h(e)),at(l,h(l))],tone(k+2),cedar)
        for(let y=.50;y<h(l)-.05;y+=.51)if(y>y0+.05){const [x,,z]=at(l-.002,0,.02),[X,,Z]=at(l+.036,0,.02);wall(x,z,X,Z,y-.02,y+.02,.04,pin)}}
      quad([at(0,low(0),-.012),at(L,low(L),-.012),at(L,high(at(L,0)[0],at(L,0)[2]),-.012),at(0,high(at(0,0)[0],at(0,0)[2]),-.012)].map((p,i)=>p),0x4a3524)
    }
    const flat=y=>()=>y,roof=x=>ceiling(x)
    planks([-1.15,z0],[xe(z0),z0],[0,1],flat(0),roof)
    planks([-1.15,z0],[-1.15,-1.88],[1,0],flat(0),roof);planks([-1.15,.215],[-1.15,.99],[1,0],flat(0),roof)
    planks([1.6,z1],[xe(z1),z1],[0,-1],l=>1.6+l>14.25?2.15:2.5,roof)
    planks([14.11,2.9],[14.11,z1],[1,0],flat(0),()=>2.5)
    wall(-1.15,-1.88,-1.15,.215,2.12,2.42,.03,board[1])
    slab([[-1.16,2.95],[14.25,2.95],[14.25,z1],[-1.16,z1]].map(([x,z])=>W(x,z)),2.47,2.50,ply,lit)
    // 東の斜めの壁。上は横長の羽根窓。
    planks([xe(z0)-.01,z0],[xe(z1)-.01,z1],[-.972,-.234],flat(0),(x,z)=>5.62)
    for(let y=5.70,k=0;y<7.05;y+=.1145,k++){const hi=z=>ceiling(xe(z));if(y+.05>hi(z1-.4))continue
      wall(xe(z0)-.02,z0,xe(z1)-.02,z1,y,Math.min(y+.062,7.2),.02,0xcfd2cf)}
    quad([[xe(z0)+.03,5.6,z0],[xe(z1)+.03,5.6,z1],[xe(z1)+.03,ceiling(xe(z1)),z1],[xe(z0)+.03,ceiling(xe(z0)),z0]],0x9fabb1,'灯')
    // 赤い鋼の梁。丸太の列の上を南北に渡る。
    for(const u of gaps){const x=plan(u,0)[0],y=ceiling(x);wall(x,z0,x,z1,y-.285,y-.125,.03,rail);wall(x,z0,x,z1,y-.295,y-.28,.11,rail);wall(x,z0,x,z1,y-.135,y-.12,.11,rail)}
    // 線状の灯り
    // 手洗いの上は、内側の2列と外側の2列が互い違いに並ぶ。位置は動画 qvFlaQgzdSA の2.3mより西の4本を解いた値で、東へは柱の間隔でくり返した（推定）。
    for(const [o,from,step]of [[-4.99,.077,1.851],[-1.55,-.22,3.72],[-.69,1.42,3.72],[.69,1.42,3.72],[1.55,-.22,3.72]])for(let k=0;k<9;k++){const x=from+step*k,z=mid+o
      if(x+.6>xe(z)-.3)continue
      const y=q=>ceiling(q)-.05,a=x-.63,b=x+.63;pipe(pt(a,y(a),z),pt(b,y(b),z),.028,0xfff4e2,'灯',8);pipe(pt(a,y(a)+.035,z),pt(b,y(b)+.035,z),.03,0xb9b7b0,lit,6)}
  }
}
// 床の矢印。白い帯は通路、黄緑の帯は小便器の側。先は西の出口を向く。
const size=[1040,100]
const strips=(col,draw)=>p=>{
  const {c}=p;p.box(0,0,1040,100,col)
  draw(p);c.globalAlpha=1
}
const plain=p=>({...p,round:(x,y,w,h,r,col)=>{if(w!==300)p.round(x,y,w,h,r,col)}})
const whiteBand=strips('#e9e9e6',p=>{for(let k=0;k<4;k++){picto(plain(p),'男女',20+260*k,10,80);p.text('オールジェンダー',104+260*k,40,84,12,'#26282b',500);p.text('トイレ',104+260*k,56,36,12,'#26282b',500);p.text('ALL GENDER',194+260*k,44,72,13,'#26282b',500);p.text('TOILET',194+260*k,62,46,13,'#26282b',500)}})
const greenBand=strips('#b5cc83',p=>{for(let k=0;k<7;k++)picto(plain(p),'男女',30+146*k,8,84)})
export function roomArrows(group,light,{world}){
  const make=(list,draw,name)=>{
    const pos=[],uv=[],ix=[]
    for(const [u,v,L=1.15]of list){
      const [x,z]=plan(u,v)
      for(const [a,l]of [[0,L],[.62,.62],[-.62,.62]]){
        const c=Math.cos(a),s=Math.sin(a),i=pos.length/3
        for(const [d,w]of [[0,-.05],[l,-.05],[l,.05],[0,.05]]){const [X,Z]=world(x+c*d-s*w,z+s*d+c*w);pos.push(X-group.position.x,.016+(a?.001:0),Z-group.position.z)}
        const e=l/1.04;uv.push(0,0,e,0,e,1,0,1);ix.push(i,i+2,i+1,i,i+3,i+2)
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(Array(pos.length).fill(1.65),3));g.setIndex(ix);g.computeVertexNormals()
    const print=letterSheet({w:size[0],h:size[1],draw,near:1.6,mid:7,fine:1.5,flipY:false})
    const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name=name;print.attach(m);group.add(m)
  }
  const list=[];for(let k=0;k<4;k++)list.push([372+64.3*k,446.5],[384+64.3*k,413.5])
  make(list,whiteBand,'トイレ6の床の矢印')
  make([[395,349.2],[465,349.2],[535,349.2],[605,349.2]],greenBand,'トイレ6の床の黄緑の矢印')
}
