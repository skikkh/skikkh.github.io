// L08 受付・売り場、のれんのある木床の通路、男女の更衣室。
// 扉の位置と床の高さは既存建物の面。室内の仕切りと什器の並びは体験記の記述と写真からの推定。
import {sunMark} from './hall-l08-kit.js'
import {GROUND,ROOM,wall,rooms,doors,passage,furniture} from './hall-l08-plan.js'

const white=0xe9e8e3,cream=0xe4e2da,frame=0xb9bbba,cloth=0x5e5f63,pale=0xdcdad3,steel=0x9ea1a3,dark=0x2f3134
const CEIL=2.74

// 外から見える面。屋外の共通材質へ入れる。
export function entrance(b){
  const v=wall.v
  // 海側の外壁。開口を残して張り直す。柱形と横目地は写真28。
  let left=wall.u0
  for(const d of [...doors,{u0:wall.u1,u1:wall.u1,end:true}]){
    b.slab(left,d.u0,-.02,2.46,v-.075,v,cream)
    if(!d.end){
      b.slab(d.u0,d.u1,-.02,ROOM-.012,v-.075,v,0xa9aaa8)
      b.slab(d.u0,d.u1,d.top,2.46,v-.075,v,cream)
      for(const u of [d.u0,d.u1])b.slab(u-.028,u+.028,ROOM,d.top,v-.08,v+.03,frame)
      b.slab(d.u0,d.u1,d.top-.045,d.top+.015,v-.08,v+.03,frame)
      if(!d.open){
        b.slab(d.u0+.03,d.u1-.03,ROOM+.01,d.top-.05,v-.05,v-.012,d.top>2.4?0xc9cbca:0xb4b5b3)
        b.bar([d.u1-.12,ROOM+.92,v+.03],[d.u1-.12,ROOM+1.08,v+.03],.022,.022,steel)
      }
    }
    left=d.u1
  }
  b.slab(wall.u0,wall.u1,2.46,3.0,v-.075,v+.014,0xdcdbd5)
  b.slab(wall.u0,wall.u1,2.60,2.80,v,v+.05,frame)
  for(const u of [30.99,33.34,35.70,38.05,40.40,42.75,45.06])b.slab(u-.06,u+.06,ROOM,2.6,v,v+.055,0xd3d3ce)
  // 壁付けの灯具と看板のない札。写真28の扉脇の位置関係。
  for(const u of [42.35,40.05,36.0])b.slab(u-.05,u+.05,1.92,2.06,v+.055,v+.15,dark)
  b.slab(40.96,41.14,1.62,1.84,v-.012,v+.004,0x55565a)
  sunMark(b,[41.05,1.755,v+.008],[-1,0,0],[0,1,0],.036,pale)
  // 木床。溝は板幅0.145m。北端は段と緩い斜路、のれんの先も右手が斜路になる。
  const p=passage,board=(u0,u1,v0,v1,y0,y1)=>{
    const n=Math.max(1,Math.round(Math.abs(u1-u0)/.145))
    for(let i=0;i<n;i++){
      const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n-.009,ya=y0+(y1-y0)*i/n,yc=y0+(y1-y0)*(i+1)/n
      b.face([[a,ya,v0],[c,yc,v0],[c,yc,v1],[a,ya,v1]],i%5===2?0x4c4540:i%3?0x453f3b:0x3f3936)
    }
    b.face([[u0,y0-.022,v0],[u1,y1-.022,v0],[u1,y1-.022,v1],[u0,y0-.022,v1]],0x191716)
  }
  board(p.landing,p.end-.6,p.v0-.08,p.mid,ROOM,ROOM)
  board(p.down,p.top,p.mid,p.v1,ROOM,ROOM)
  board(p.top,p.foot,p.mid,p.v1,ROOM,GROUND)
  board(p.exit,p.down,p.mid,p.v1,GROUND,ROOM)
  const rise=(ROOM-GROUND)/3
  for(const [u,s] of [[p.end-.6,1],[p.landing,-1]])for(let i=0;i<2;i++){
    const run=s>0?.3:.25,a=u+s*run*i,y=ROOM-rise*(i+1)
    board(Math.min(a,a+s*run),Math.max(a,a+s*run),p.v0-.08,p.mid,y,y)
    for(const [q,h] of [[a,y+rise],[a+s*run,y]])b.face([[q,h-rise,p.v0-.08],[q,h-rise,p.mid],[q,h,p.mid],[q,h,p.v0-.08]],0x37322f)
  }
  // 斜路と平らな床の段差、黄色い端の帯と破線。
  b.face([[p.top,ROOM,p.mid],[p.foot,GROUND,p.mid],[p.foot,ROOM,p.mid]],0x37322f)
  b.face([[p.down,ROOM,p.mid],[p.exit,GROUND,p.mid],[p.exit,ROOM,p.mid]],0x37322f)
  for(const u of [p.top,p.down])b.slab(u-.09,u+.09,ROOM+.002,ROOM+.008,p.mid+.05,p.v1-.05,0xd9a91e)
  for(let u=p.top+.2;u<p.end-.7;u+=.33)b.slab(u,u+.17,ROOM+.002,ROOM+.007,p.mid-.045,p.mid-.012,0xd6c325)
  // 海側の灰色の幕壁、見切りの腰、白い無地の掲示板。
  const V=p.v1+.05
  b.slab(p.exit-.7,p.end,0,.62,V,V+.09,0x8f9092)
  b.slab(p.exit-.7,p.end,.62,2.62,V+.02,V+.06,cloth)
  for(let u=p.exit-.7;u<=p.end+.01;u+=1.857)b.slab(u-.024,u+.024,0,2.7,V-.012,V+.036,0x808387)
  b.bar([p.exit-.7,2.66,V+.02],[p.end,2.66,V+.02],.05,.05,0x8d9093)
  for(const [a,c] of [[36.0,38.7],[40.4,43.9]])b.slab(a,c,1.02,2.12,V-.03,V-.012,0xdfe3e5)
  // のれん。三枚の布、輪、横棒。記号は布の両面。
  const n=p.noren,top=2.76
  b.bar([n,top+.04,wall.v],[n,top+.04,V+.02],.034,.034,steel)
  for(const [a,c] of [[11.45,12.05],[12.11,13.33],[13.39,13.93]]){
    const wave=(t,h)=>n+Math.sin(t*(c-a)*13)*.022*(1.15-h)+(1-h)*.02
    b.grid((s,t)=>[wave(s,t),.71+(top-.71)*t,a+(c-a)*s],18,6,cloth)
    const r=Math.round((c-a)/.17);for(let i=0;i<=r;i++){const q=a+.03+(c-a-.06)*i/r;b.slab(n-.022,n+.022,top-.02,top+.075,q-.014,q+.014,pale)}
  }
  for(const s of [-1,1])sunMark(b,[n+s*.052,1.73,12.72],[0,0,-s],[0,1,0],.475,pale)
}

// 室内。蛍光灯のある乾いた部屋なので専用の材質へ入れる。lamp は発光面。
export function indoors(b,lamp,glass){
  const {shop,women,men}=rooms
  for(const [name,[a,c]] of Object.entries(rooms)){
    const {back,front}=wall,floor=name==='shop'?0x77787a:0x4b4d50
    b.face([[a,ROOM,back],[c,ROOM,back],[c,ROOM,front+.09],[a,ROOM,front+.09]],floor)
    b.face([[a,CEIL,back],[c,CEIL,back],[c,CEIL,front],[a,CEIL,front]],0xe2e3e0)
    b.face([[a,ROOM,back],[c,ROOM,back],[c,CEIL,back],[a,CEIL,back]],white)
    b.face([[a,ROOM,back],[a,ROOM,front],[a,CEIL,front],[a,CEIL,back]],white)
    b.face([[c,ROOM,back],[c,ROOM,front],[c,CEIL,front],[c,CEIL,back]],white)
    let left=a
    for(const d of [...doors.filter(d=>d.open===name),{u0:c,u1:c}]){
      b.face([[left,ROOM,front],[d.u0,ROOM,front],[d.u0,CEIL,front],[left,CEIL,front]],white)
      if(d.open){
        b.face([[d.u0,d.top,front],[d.u1,d.top,front],[d.u1,CEIL,front],[d.u0,CEIL,front]],white)
        for(const u of [d.u0,d.u1])b.face([[u,ROOM,front],[u,ROOM,wall.v-.07],[u,d.top,wall.v-.07],[u,d.top,front]],frame)
      }
      left=d.u1
    }
    // 幅木と天井の細長い照明。
    b.slab(a,c,ROOM,ROOM+.06,back,back+.012,0x8b8c8d)
    for(const u of name==='women'?[36.2,38.8]:[(a+c)/2]){
      b.slab(u-.09,u+.09,CEIL-.035,CEIL-.002,7.1,9.9,0xd8d9d6)
      lamp.face([[u-.055,CEIL-.037,7.15],[u+.055,CEIL-.037,7.15],[u+.055,CEIL-.037,9.85],[u-.055,CEIL-.037,9.85]],[2.3,2.32,2.35])
    }
    b.slab(a+.6,a+1.45,CEIL-.36,CEIL-.06,back+.005,back+.25,0xe6e6e2)
    b.slab(a+.65,a+1.4,CEIL-.35,CEIL-.31,back+.2,back+.262,0x7b7d7e)
  }
  for(const u of [35.25,35.85,36.45,37.05,38.05,38.65,39.25])b.slab(u,u+.004,ROOM+.002,ROOM+.004,6.7,11.2,0x3c3e41)
  // 売り場。穴あき支柱の白い棚四段と、畳んだ衣類・帽子・箱。文字の読めない値札は無地のまま。
  const [s0,s1,v0,v1]=furniture.shop[0]
  b.slab(s1-.02,s1,ROOM,2.45,v0,v1,0xededea)
  for(let i=0;i<=4;i++){
    const v=v0+(v1-v0)*i/4
    b.slab(s1-.055,s1-.02,ROOM,2.45,v-.018,v+.018,0xdcdcd8)
    for(let y=.62;y<2.4;y+=.075)b.slab(s1-.058,s1-.054,y,y+.04,v-.006,v+.006,0x35373a)
  }
  const tones=[0xd9d6cd,0x27282b,0xdedcd4,0x8e8c8c,0x2b2d31,0x77757a,0xe2dfd6]
  for(const [k,y] of [.80,1.17,1.56].entries()){
    b.slab(s0,s1-.03,y,y+.028,v0,v1,0xe9e9e5)
    b.slab(s0-.01,s0,y-.022,y+.055,v0,v1,0xcfd4d6)
    for(let i=0;i<7;i++){
      const v=v0+.3+i*.61,h=[.23,.17,.2][k]
      if(k===2&&i>3){for(let j=0;j<4;j++)b.slab(s0+.06,s1-.12,y+.03,y+.27,v-.25+j*.125,v-.14+j*.125,j%2?0xe7e6e2:0xdad9d5)}
      else if(k===1&&i===6)for(const j of [-.16,-.03,.12,.25]){b.box(s0+.2,v+j,y+.03,y+.075,.27,.095,4,j<0?0xeeede9:0x232427);b.box(s0+.13,v+j,y+.075,y+.12,.1,.1,4,j<0?0xe8e7e2:0x1d1e20)}
      else for(let j=0;j<4;j++)b.box(s0+.21,v+.004*j,y+.03+h*j/4,y+.03+h*(j+1)/4-.006,.33,.46-.012*(j%2),0,tones[(i+k*2)%7])
    }
  }
  for(let i=0;i<4;i++)b.slab(s0+.02,s1-.05,ROOM+.01,ROOM+.27,v0+.05+i*1.1,v0+1.05+i*1.1,0xd4d5d2)
  // 奥の面。灰色の見出しとシャツ、ポンチョ。
  const w=wall.back+.06
  b.slab(41.7,43.5,ROOM+.05,2.02,w-.03,w,0xecece8)
  b.slab(41.6,43.6,2.02,2.42,w-.02,w+.012,0x8d8e92)
  b.slab(41.6,43.6,ROOM,ROOM+.05,w-.03,w+.32,0xd9dad7)
  const garment=(u,y,h,width,sleeve,color,mark)=>{
    const z=w+.1
    b.grid((s,t)=>{const x=(s-.5)*width*(1+.12*(1-t));return [u+x,y-h+h*t,z+.045*Math.cos((s-.5)*Math.PI)+.012*Math.sin(s*19)*(1-t)]},14,6,color)
    for(const q of [-1,1])b.face([[u+q*width*.46,y,z+.02],[u+q*(width*.5+sleeve),y-.36,z+.015],[u+q*(width*.5+sleeve*.62),y-.48,z+.015],[u+q*width*.5,y-.24,z+.02]],color)
    b.tube([[u-.2,y+.01,z],[u,y+.09,z],[u+.2,y+.01,z]],.008,0xf0f0ee,5)
    b.tube([[u,y+.09,z],[u,y+.17,z-.02]],.004,steel,4)
    sunMark(b,[u,y-.27,z+.052],[1,0,0],[0,1,0],.055,mark)
  }
  garment(42.15,2.16,.86,.5,.14,0x8f8d8b,0xe5e3dc);garment(43.0,2.16,1.2,.62,.26,0xe4dfd2,0x6a6968)
  // 受付兼飲み物の台。木目の天板、誓約書、紙コップ、二つの瓶。
  const [c0,c1,d0,d1]=furniture.shop[2]
  b.slab(c0,c1,ROOM+.74,ROOM+.775,d0,d1,0xb79f80)
  b.slab(c0+.02,c1-.06,ROOM,ROOM+.74,d0+.04,d1-.04,0xe5e4df)
  for(let i=0;i<8;i++)b.slab(c0+.01,c1-.01,ROOM+.775,ROOM+.7765,d0+.03+i*.44,d0+.04+i*.44,0xa58d6f)
  for(const v of [7.0,8.1])b.slab(c0+.2,c0+.5,ROOM+.777,ROOM+.78,v,v+.42,0x4a4b50)
  for(const v of [6.7,7.75])b.slab(c0+.16,c0+.46,ROOM+.777,ROOM+.783,v-.12,v+.1,0xf1f1ee)
  for(let i=0;i<3;i++){
    const v=9.0+.22*i,y=ROOM+.777
    b.lathe(c0+.2,v,[[.031,y],[.033,y+.13],[.016,y+.175],[.0155,y+.21]],0x4f94c4,14);b.lathe(c0+.34,v,[[.024,y],[.025,y+.09],[.013,y+.12],[.013,y+.145]],0x5c3114,14)
    b.lathe(c0+.34,v,[[.0255,y+.02],[.0258,y+.07]],0xc4391f,14)
  }
  for(let i=0;i<4;i++)b.lathe(c0+.17,6.45,[[.03,ROOM+.777+i*.02],[.04,ROOM+.88+i*.02]],0xf4f3ef,14)
  // スタンプ二台と背後の札。
  b.slab(c0+.06,c0+.075,ROOM+.777,ROOM+1.16,9.35,9.75,0xf4f4f1)
  b.slab(c0+.076,c0+.079,ROOM+1.04,ROOM+1.13,9.38,9.72,0x6c9a35)
  for(const v of [9.42,9.68]){b.slab(c0+.24,c0+.33,ROOM+.777,ROOM+.83,v-.05,v+.05,0xc7211d);b.lathe(c0+.285,v,[[.018,ROOM+.83],[.024,ROOM+.92],[.036,ROOM+.93],[.036,ROOM+.955]],0xc7211d,12)}
  // 受付の両開きのガラス扉。片側だけ開けた状態。
  const v=wall.v-.03
  glass.face([[43.9,ROOM+.06,v],[44.69,ROOM+.06,v],[44.69,2.25,v],[43.9,2.25,v]],[.62,.7,.72])
  for(const y of [ROOM+.035,2.27])b.slab(43.89,44.7,y-.03,y+.03,v-.02,v+.02,frame)
  for(const u of [43.89,44.68])b.slab(u-.03,u+.03,ROOM+.01,2.3,v-.02,v+.02,frame)
  // 海側へ大きく開いた一枚。蝶番は u=43.0。
  const h=[43.0,v+.09],e=[-.965,.262],leaf=(d,o=0)=>[h[0]+e[0]*d-e[1]*o,h[1]+e[1]*d+e[0]*o],post=(d,y)=>{const [u,q]=leaf(d);return [u,y,q]}
  glass.face([post(.05,ROOM+.06),post(.80,ROOM+.06),post(.80,2.25),post(.05,2.25)],[.62,.7,.72])
  for(const d of [.03,.82])b.bar(post(d,ROOM+.01),post(d,2.3),.05,.045,frame)
  for(const y of [ROOM+.035,2.27])b.bar(post(.03,y),post(.82,y),.045,.06,frame)
  {const [u,q]=leaf(.74,-.06);b.tube([[u,ROOM+.75,q],[u,ROOM+1.25,q]],.016,0xc9ccce,8)}
  b.tube([[43.98,ROOM+.75,v+.07],[43.98,ROOM+1.25,v+.07]],.016,0xc9ccce,8)
  // 更衣室の扉は内側へ開いて壁に寄せる。
  for(const [u,s] of [[33.76,-1],[35.49,1]])b.box(u+s*.03,wall.front-.41,ROOM+.012,2.22,.035,.76,0,0xc6c8c7)
  dressing(b,lamp,glass)
}

function dressing(b,lamp,glass){
  const locker=(u0,u1,v0,v1,n,facing)=>{
    b.slab(u0,u1,ROOM,ROOM+1.79,v0,v1,0xd5d6d3)
    const f=facing>0?u1:u0,step=(v1-v0)/n
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const a=v0+step*i+.012,y=ROOM+.05+.87*j
      b.slab(f,f+facing*.014,y,y+.84,a,a+step-.024,0xe3e4e1)
      b.slab(f+facing*.014,f+facing*.024,y+.42,y+.5,a+step-.085,a+step-.05,0x6d7073)
      for(let k=0;k<3;k++)b.slab(f+facing*.014,f+facing*.016,y+.73+k*.025,y+.736+k*.025,a+.09,a+step-.12,0x999b9b)
    }
  }
  // 12 人分のロッカー、三つのシャワー、三つのドライヤー、給水器は女性更衣室の体験記にある数。
  const [l0,l1,a0,a1]=furniture.women[0];locker(l0,l1,a0,a1,6,-1)
  const [m0,m1,n0,n1]=furniture.men[0];locker(m0,m1,n0,n1,6,1)
  const booths=(u0,u1,v0,v1,n)=>{
    const w=(u1-u0)/n
    b.slab(u0,u1,ROOM,ROOM+.09,v0,v1,0xdfe0de)
    for(let i=0;i<=n;i++)b.slab(u0+w*i-.018,u0+w*i+.018,ROOM+.09,2.5,v0,v1,0xe6e7e4)
    for(let i=0;i<n;i++){
      const u=u0+w*(i+.5)
      b.tube([[u,ROOM+1.0,v0+.04],[u,ROOM+1.86,v0+.04],[u,ROOM+1.92,v0+.2]],.011,steel,7)
      b.lathe(u,v0+.24,[[.012,ROOM+1.93],[.06,ROOM+1.9],[.06,ROOM+1.885],[0,ROOM+1.885]],0xc3c7c9,14)
      b.slab(u-.09,u+.09,ROOM+1.0,ROOM+1.07,v0+.01,v0+.07,0xb6babc)
      b.grid((s,t)=>[u0+w*i+.03+s*(w*.62),ROOM+.16+1.86*t,v1-.03+.025*Math.sin(s*24)],22,1,0xe9e8e4)
      b.bar([u0+w*i,ROOM+2.03,v1-.03],[u0+w*(i+1),ROOM+2.03,v1-.03],.022,.022,steel)
    }
  }
  booths(34.66,37.62,5.59,6.66,3);booths(31.75,34.58,5.59,6.62,3)
  // 灰色の化粧台、鏡、二・三台のドライヤー。写真の台は幕板が灰色、下は布で隠す。
  const vanity=(u0,u1,v0,v1,along,n)=>{
    b.slab(u0,u1,ROOM+.71,ROOM+.80,v0,v1,0x8e8c8d)
    b.slab(u0+.004,u1-.004,ROOM+.80,ROOM+.803,v0+.004,v1-.004,0xb0adac)
    if(along==='u')b.grid((s,t)=>[u0+.03+s*(u1-u0-.06),ROOM+.02+.7*t,v1-.06+.014*Math.sin(s*70)],50,1,0xe1ddd3)
    else b.grid((s,t)=>[u0+.06+.014*Math.sin(s*70),ROOM+.02+.7*t,v0+.03+s*(v1-v0-.06)],50,1,0xe1ddd3)
    const m=along==='u'?[[u0+.05,v0+.012],[u1-.05,v0+.012]]:[[u1-.012,v0+.05],[u1-.012,v1-.05]]
    glass.face([[m[0][0],ROOM+.93,m[0][1]],[m[1][0],ROOM+.93,m[1][1]],[m[1][0],ROOM+1.6,m[1][1]],[m[0][0],ROOM+1.6,m[0][1]]],[1.05,1.1,1.12])
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=along==='u'?u0+(u1-u0)*t:u0+.24,v=along==='u'?v0+.26:v0+(v1-v0)*t,y=ROOM+.84
      b.tube([[u-.1,y,v],[u+.09,y,v+.03]],.029,0x343538,10);b.tube([[u+.03,y-.005,v+.01],[u+.02,y-.02,v+.15]],.018,0x343538,8)
      b.tube(Array.from({length:22},(_,k)=>{const q=k*.62;return [u-.16+Math.cos(q)*(.05+.0015*k),ROOM+.809+.0006*k,v+.04+Math.sin(q)*(.035+.001*k)]}),.0045,0x232427,5)
    }
    b.lathe(u1-.12,v1-.13,[[.036,ROOM+.803],[.036,ROOM+.9],[.012,ROOM+.92],[.012,ROOM+.95]],0xe8e5dc,12)
  }
  vanity(38.05,39.75,5.59,6.08,'u',3);vanity(34.08,34.58,7.2,8.9,'v',2)
  // 長椅子、履物入れと白いサンダル、給水器。
  for(const [u0,u1,v0,v1] of [furniture.women[3],furniture.men[3]]){
    b.slab(u0,u1,ROOM+.38,ROOM+.43,v0,v1,0xc9c2b4)
    for(const u of [u0+.1,u1-.1])b.slab(u-.02,u+.02,ROOM,ROOM+.38,v0+.05,v1-.05,0x8b8d8f)
  }
  const [g0,g1,h0,h1]=furniture.women[4]
  for(let j=0;j<4;j++)b.slab(g0,g1,ROOM+.06+j*.25,ROOM+.085+j*.25,h0,h1,0xe3e2dd)
  for(const q of [h0,(h0+h1)/2,h1-.02])b.slab(g0,g1,ROOM,ROOM+.835,q,q+.02,0xe3e2dd)
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
    const q=h0+.13+i*.235,y=ROOM+.09+j*.25
    b.box(g0+.17,q,y,y+.03,.25,.085,0,0xf0efeb);b.box(g0+.23,q,y+.03,y+.075,.1,.09,0,0xf0efeb)
  }
  b.slab(39.35,39.7,ROOM,ROOM+.98,9.85,10.2,0xeceded);b.lathe(39.525,10.025,[[.13,ROOM+.98],[.135,ROOM+1.28],[.05,ROOM+1.34],[0,ROOM+1.34]],0x8fb7cf,18)
  b.slab(39.34,39.35,ROOM+.66,ROOM+.86,9.93,10.12,0x5b6065)
  lamp.face([[39.338,ROOM+.9,9.98],[39.338,ROOM+.9,10.07],[39.338,ROOM+.92,10.07],[39.338,ROOM+.92,9.98]],[.3,.8,1.4])
}
