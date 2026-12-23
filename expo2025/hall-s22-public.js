// S22 英国館の退場側。2階の退場ロビー、階段、売店、食堂、バー。
// 平面と什器の位置は設計者の図。色と仕上げは会期中の来場者・報道・施工側の写真。食堂の細部だけは図面からの推定。
import {ground,upper,half,riser,stairs,diningTables,barTables,lounge} from './hall-s22-plan.js'
import {kind as K,seeded} from './hall-s22-parts.js'
const sage=0x828f8c,trim=0x5f6a68,oak=0xb98a58,cream=0xe9e6df,white=0xf2f1ee,charcoal=0x2a2f33,steel=0xb7bcc0,frame=0x26433f,black=0x101216

function plant(b,x,z,y,h,seed){
 b.round(x,z,y,y+.34,.15,.19,0x8c6a45,K.room,12)
 const r=seeded(seed);for(let i=0;i<13;i++){const t=i*2.4,l=h*(.34+.22*r()),e=h*(.55+.45*r()),dx=Math.cos(t),dz=Math.sin(t)
  const mid=[x+dx*l*.5,y+.32+e*.72,z+dz*l*.5],tip=[x+dx*l,y+.3+e*.62,z+dz*l],w=.055
  b.face([[x,y+.3,z],[mid[0]-dz*w,mid[1],mid[2]+dx*w],[tip[0],tip[1],tip[2]],[mid[0]+dz*w,mid[1],mid[2]-dx*w]],[0x3d6b35,0x4e7f3f,0x345a2e][i%3],K.room)}
}
function exitLobby(b){
 b.main().floor(upper)
 const top=7.55
 b.flat(-130.6,-120.37,137.5,144.4,upper,0xae9474,K.tile,1);b.flat(-133.76,-130.6,140.75,144.2,upper,0xae9474,K.tile,1)
 // 部屋5の戸とバーの戸を残した南の壁、東の受付側。
 b.opened([-133.76,144.16],[-120.37,144.16],upper,top,[[4.97,6.9,upper,upper+2.3],[11.06,13.2,upper,upper+2.5]],sage,K.room)
 b.panel([-120.37,139.85],[-120.37,144.16],upper,top,sage,K.room)
 for(const u of [-128.79,-126.86])b.panel([u,144.16],[u,144.55],upper,upper+2.3,trim,K.room)
 for(const u of [-122.7,-120.56])b.panel([u,144.16],[u,144.8],upper,upper+2.5,charcoal,K.room)
 // 広告を貼った厚い壁。奥は昇降機前と係員区画。
 b.box(-125.6,-121.56,upper,top,139.6,139.9,sage,K.room);b.sign('mural',-125.55,-121.75,upper+.12,upper+2.5,139.915,30)
 b.box(-123.75,-122.85,upper+1.3,upper+1.86,139.9,139.96,0x15161b,K.room);b.box(-123.72,-122.88,upper+1.33,upper+1.83,139.96,139.965,0xc56bd8,K.glow,.95)
 for(let i=0;i<3;i++)b.box(-123.58,-123.02+(i&1)*-.12,upper+1.48+i*.09,upper+1.505+i*.09,139.965,139.968,0xf6e9ff,K.glow,1)
 b.box(-128.0,-127.28,upper,top,139.6,139.9,sage,K.room)
 b.panel([-121.56,139.75],[-120.37,139.75],upper,top,sage,K.room);b.box(-121.35,-120.6,upper,upper+2.15,139.75,139.8,0xe8e6df,K.room)
 b.panel([-125.5,137.5],[-125.5,139.6],upper,top,sage,K.room);b.panel([-130.35,137.5],[-125.5,137.5],upper,top,0xcfcfc6,K.room)
 for(const [a,c]of [[-129.41,-128.49],[-126.84,-125.92]]){b.box(a-.08,c+.08,upper,upper+2.22,137.5,137.54,0x868c8e,K.room);b.box(a,(a+c)/2-.004,upper,upper+2.12,137.54,137.55,steel,K.room);b.box((a+c)/2+.004,c,upper,upper+2.12,137.54,137.55,steel,K.room);b.box((a+c)/2-.12,(a+c)/2+.12,upper+2.28,upper+2.38,137.5,137.55,0xffb35c,K.glow,.9)}
 plant(b,-126.2,139.3,upper,1.35,31)
 // 白い細幅の格子天井。上の黒い空間を残し、視線の先の受付へ向けて流す。
 b.flat(-130.5,-120.3,137.4,144.2,top,black,K.black)
 // 階段の間は3階まで吹き抜け、退場ロビーの低い天井とは垂れ壁で分ける。
 b.panel([-133.76,144.16],[-130.5,144.16],top-.05,9.5,0xb9c0bd,K.room);b.panel([-130.6,142.42],[-130.6,144.16],top-.15,9.5,0xb9c0bd,K.room);b.panel([-130.45,142.42],[-130.45,144.16],top-.15,top,sage,K.room);b.flat(-130.6,-130.45,142.42,144.16,top-.15,sage,K.room)
 for(let i=0;i<22;i++)b.box(-130.3,-120.5,upper+2.93,upper+3.05,140.02+i*.187,140.07+i*.187,0xeceae5,K.room)
 b.box(-130.4,-120.37,upper+2.88,top,143.98,144.16,sage,K.room);b.flat(-130.4,-125.5,137.5,139.7,upper+2.9,0xf0eee9,K.room)
 for(const [u,d]of [[-129.4,141.2],[-127.2,142.8],[-125.1,141.2],[-123,142.8],[-121.5,141.3]])b.round(u,d,upper+2.9,upper+2.925,.07,.07,0xfff3d6,K.glow,12,1.15)
 // 黒褐色の縦格子を巻いた受付台、白い大型画面、右向きのバー案内。
 const ring=[];for(let i=0;i<28;i++){const t=i*Math.PI/14,c=Math.cos(t),s=Math.sin(t);ring.push([-121.28+.3*Math.sign(c)*Math.abs(c)**.55,141.9+.45*Math.sign(s)*Math.abs(s)**.55])}
 ring.forEach((p,i)=>{const q=ring[(i+1)%28];b.panel(p,q,upper+.07,upper+1.03,i&1?0x3a2c26:0x211916,K.room);b.panel(p,q,upper,upper+.07,0xb9bcbc,K.room);b.panel(p,q,upper+1.03,upper+1.07,0xe9e9e6,K.room)})
 b.sheet(ring,upper+1.07,0xf1f1ee,K.room)
 b.box(-120.44,-120.385,upper+1.32,upper+2.16,141.1,142.65,0x15161a,K.room);b.box(-120.45,-120.44,upper+1.35,upper+2.13,141.13,142.62,0xf6f8ff,K.glow,1.05)
 b.wall(-120.39,143.2,Math.PI/2).floor(upper);b.sign('guide',-.33,.33,upper+1.4,upper+2.0,.03,30)
 b.main();b.round(-120.62,143.05,upper+.05,upper+.5,.075,.075,0xc92620,K.room,12);b.round(-120.62,143.05,upper+.5,upper+.58,.03,.03,0x232323,K.room,8);b.box(-120.4,-120.38,upper+.72,upper+1.0,142.93,143.2,0xd63a32,K.room)
 // 開いたバーのガラス戸の框。
 for(const u of [-122.68,-120.58])for(const [d0,d1]of [[143.12,143.2],[144.05,144.13]])b.box(u-.022,u+.022,upper+.01,upper+2.42,d0,d1,charcoal,K.room)
 for(const u of [-122.68,-120.58])for(const y of [upper+.01,upper+2.34])b.box(u-.022,u+.022,y,y+.09,143.2,144.05,charcoal,K.room)
}

function staircase(b){
 b.main()
 const [L0,L1]=stairs.left,[R0,R1]=stairs.right,wall=0xb9c0bd,tread=0x8e8f8c
 const flight=(x0,x1,z0,z1,y0,n)=>{const step=(z1-z0)/n
  for(let i=0;i<n;i++){const y=y0+(i+1)*riser,a=z0+i*step,c=a+step;b.floor(y);b.flat(x0,x1,a,c,y,tread,K.room);b.panel([x0,a],[x1,a],y-riser,y,0x6f716f,K.room);b.box(x0,x1,y,y+.004,Math.min(a,a+.05*Math.sign(step)),Math.max(a,a+.05*Math.sign(step)),0x33383a,K.room)}
  const s=y0,e=y0+n*riser;b.face([[x0,s-.18,z0],[x1,s-.18,z0],[x1,e-.18,z1],[x0,e-.18,z1]],0xc7cbc8,K.room,.5)
  return [s,e]
 }
 // 下段12段、折返しの踊り場、上段15段。
 flight(R0,R1,139.6,136.2,ground,12);flight(L0,L1,136.6,140.75,half,15)
 b.floor(half).flat(L0,R1,134.76,136.62,half,tread,K.room);b.flat(L0,R1,134.76,136.6,half-.2,0xc7cbc8,K.room,.5)
 // 3階への続き。イベント時だけの区画なので鎖を張り、歩行も止める。
 flight(R0,R1,140.97,136.2,upper,17);b.flat(L0,R1,134.76,136.25,upper+17*riser,0xc7cbc8,K.room,.5)
 b.panel([R0,139.76],[R1,139.76],2.84,4.88,wall,K.room)
 // 上段の下と2階の床の小口。踊り場から隣室の壁が見えないように閉じる。
 b.panel([L0,139.7],[L0,140.8],3.0,upper,wall,K.room);b.panel([L0,140.76],[-132.18,140.76],2.98,upper-.01,wall,K.room);b.panel([-132.18,139.76],[-132.18,140.76],2.98,upper-.01,wall,K.room);b.panel([-132.2,139.76],[R0,139.76],2.98,upper+.02,wall,K.room)
 b.rod([R0+.1,upper+.88,141.05],[R1-.05,upper+.88,141.05],.035,0xc53a31,K.room);b.box(R0+.5,R0+.95,upper+.62,upper+.88,141.04,141.06,0xf0efe9,K.room)
 b.floor(ground)
 b.panel([L0,134.76],[R1,134.76],ground,9.5,wall,K.room);b.panel([L0,134.76],[L0,144.16],upper,9.5,wall,K.room);b.panel([L0,134.76],[L0,139.7],ground,upper,wall,K.room)
 b.panel([R1-.008,134.76],[R1-.008,142.42],upper-.4,9.5,wall,K.room);b.panel([R1-.008,134.76],[R1-.008,139.75],ground,upper,wall,K.room);b.box(-130.6,-130.36,ground,upper,137.5,139.75,cream,K.room);b.box(-130.6,-130.36,upper,7.55,137.5,142.42,sage,K.room)
 b.flat(L0,R1,134.7,144.2,9.48,0xe3e5e1,K.room)
 // 1階は左段の下が物入れ。閉じた白い戸を付ける。
 b.panel([L0,139.7],[-132.07,139.7],ground,3.0,cream,K.room);b.panel([-132.07,139.7],[-132.07,136.2],ground,half,wall,K.room);b.box(-133.45,-132.6,ground,2.15,139.7,139.73,0xd9d8d2,K.room)
 b.box(-132.26,-132.11,upper-.32,upper+1.05,136.6,142,0xd4d7d3,K.room)
 b.face([[-132.18,ground+1.0,139.6],[-132.18,half+1.0,136.2],[-132.18,half,136.2],[-132.18,ground,139.6]],0xd4d7d3,K.room,1)
 b.face([[-132.2,half,136.6],[-132.2,upper,140.75],[-132.2,upper+1.0,140.75],[-132.2,half+1.0,136.6]],0xd4d7d3,K.room,1)
 b.rod([-131.98,ground+.92,139.7],[-131.98,half+.92,136.25],.045,steel,K.room);b.rod([-130.69,ground+.92,139.7],[-130.69,half+.92,136.25],.045,steel,K.room)
 b.rod([-133.66,half+.92,136.6],[-133.66,upper+.92,140.85],.045,steel,K.room);b.rod([-132.38,half+.92,136.6],[-132.38,upper+.92,140.85],.045,steel,K.room)
 for(const [y,d]of [[half+2.3,135.6],[upper+3.6,139],[upper+3.6,142.5]])b.box(-132.9,-131.5,y,y+.05,d,d+.12,0xf7f8f1,K.glow,1.05)
}

// 商品。箱・缶・布・ぬいぐるみを棚ごとに変え、正体が読めない商品名は作らない。
function goods(b,x,y,z,w,d,seed,type){
 const r=seeded(seed*97+13),n=Math.max(2,Math.floor(w/.17))
 for(let i=0;i<n;i++){
  const x0=x-w/2+(i+.12)*w/n,s=w/n*.76,c=[0x23407c,0xe0453a,0x7eb0c6,0xf3efe4,0xc99a55,0xd98aa0,0x3f6b57][Math.floor(r()*7)]
  if(type==='gift'){if(i%2)continue;const h=.2;b.box(x0,x0+w/n*1.7,y,y+h,z-.1,z+.1,white,K.room);b.sign('gift',x0,x0+w/n*1.7,y,y+h,z+.103,30)}
  else if(type==='mug'){b.round(x0+s/2,z,y,y+.095,.04,.042,r()<.5?white:c,K.room,10);b.round(x0+s/2,z-.11,y,y+.095,.04,.042,c,K.room,10)}
  else if(type==='scarf'){b.box(x0,x0+s,y-.02,y+.34+.05*r(),z-.02,z+.015,c,K.room);b.box(x0+s*.3,x0+s*.42,y-.02,y+.33,z+.015,z+.02,[0xf3cf5c,0xf0f0ec,0x35477c][i%3],K.room)}
  else if(type==='bear'){ // 青い上着と赤い帽子の熊
   if(i%2)continue;const u=x0+s*.7;b.round(u,z,y,y+.17,.085,.055,0x1f4a9c,K.room,9);b.round(u,z,y+.16,y+.27,.055,.05,0xc98a35,K.room,9);b.round(u,z,y+.255,y+.27,.1,.095,red,K.room,10);b.round(u,z,y+.27,y+.33,.055,.045,red,K.room,9);for(const k of [-1,1])b.round(u+k*.055,z+.07,y,y+.05,.03,.026,0xc98a35,K.room,7);b.box(u-.012,u+.012,y+.2,y+.222,z+.05,z+.066,0x1a1412,K.room)}
  else if(type==='dog'){if(i%2)continue;const u=x0+s*.7;b.round(u,z,y,y+.17,.08,.06,0xd9c19a,K.room,9);b.round(u,z+.01,y+.17,y+.29,.055,.05,0xdcc7a3,K.room,9);for(const k of [-1,1])b.box(u+k*.066-.012,u+k*.066+.012,y+.14,y+.28,z-.03,z+.03,0x7a4726,K.room);b.round(u,z+.075,y+.195,y+.23,.02,.02,0x14110f,K.room,8);for(const k of [-1,1])b.round(u+k*.045,z+.1,y,y+.055,.036,.03,0xd9c19a,K.room,7)}
  else if(type==='rabbit'){const u=x0+s/2;b.round(u,z,y,y+.12,.05,.036,0x86bccb,K.room,8);b.round(u,z,y+.115,y+.19,.036,.032,0xc79a68,K.room,8);for(const k of [-1,1])b.box(u+k*.016-.008,u+k*.016+.008,y+.18,y+.27,z-.008,z+.008,0xc79a68,K.room)}
  else{const h=.07+.13*r();b.box(x0,x0+s,y,y+h,z-.08,z+.08,c,K.room);b.box(x0+s*.15,x0+s*.85,y+h*.35,y+h*.68,z+.08,z+.083,r()<.5?white:0xe5c06c,K.room)}
 }
}
const red=0xdc3b30
// 壁面棚。木の縦枠、乳白の光る背板、ガラスの中段、白い下部収納。
function shelving(b,u,d,angle,count,seed,types){
 b.wall(u,d,angle).floor(ground)
 const w=.82,x0=-count*w/2
 for(let i=0;i<=count;i++)b.box(x0+i*w-.025,x0+i*w+.025,ground,2.62,.02,.4,oak,K.room)
 b.box(x0-.025,-x0+.025,2.58,2.64,.02,.41,oak,K.room)
 for(let i=0;i<count;i++){
  const a=x0+i*w+.027,c=x0+(i+1)*w-.027
  b.box(a,c,ground,.68,.03,.42,white,K.room);b.box(a+.38,a+.386,ground+.05,.66,.42,.423,0xb7b6b1,K.room);b.flat(a,c,.03,.42,.685,0xf4f2ec,K.room)
  b.box(a,c,.69,2.58,.022,.03,0xcfa87a,K.room);b.box(a,c,2.03,2.57,.031,.034,0xfff0d6,K.glow,.9)
  for(const y of [1.12,1.52,1.98]){b.box(a,c,y,y+.018,.04,.36,y>1.9?oak:0xa9c4bd,K.room);b.box(a+.02,c-.02,y-.014,y-.004,.33,.35,0xffe6bb,K.glow,1.05)}
  ;[.69,1.14,1.54,2.0].forEach((y,j)=>goods(b,(a+c)/2,y,.2,w-.14,.2,seed+i*7+j,types[(i+j*3)%types.length]))
  b.box((a+c)/2-.07,(a+c)/2+.07,.695,.755,.385,.39,0xe9ece4,K.room)
 }
 b.main()
}
function table(b,u0,u1,d0,d1,h,seed,types){
 b.main().floor(ground);b.box(u0,u1,ground,h,d0,d1,white,K.room);b.box(u0-.02,u1+.02,h,h+.03,d0-.02,d1+.02,0xf7f6f2,K.room)
 const wide=u1-u0>d1-d0;(wide?b.wall((u0+u1)/2,(d0+d1)/2,0):b.wall((u0+u1)/2,(d0+d1)/2,Math.PI/2)).floor(ground)
 const len=wide?u1-u0:d1-d0,n=Math.max(2,Math.round(len/.62))
 for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n;goods(b,x,h+.03,.02,len/n*.82,.2,seed+i,types[i%types.length])
  b.sign('card',x-.09,x+.09,h+.03,h+.15,(wide?d1-d0:u1-u0)/2-.04,30)}
 b.main()
}
// 売店写真に写る白い折りたたみ自転車。前後同径の小輪と長い支柱を実部品として組む。
function bicycle(b,u,d,y){
 b.wall(u,d,.35).floor(ground)
 const ring=(x,r)=>{for(let i=0;i<24;i++){const t=i*Math.PI/12,s=(i+1)*Math.PI/12,p=(q,k)=>[x+k*Math.cos(q),y+r+k*Math.sin(q),0];b.rod(p(t,r-.015),p(s,r-.015),.028,0x1d1d1f,K.room);b.rod(p(t,r-.04),p(s,r-.04),.012,0xb98b52,K.room)}for(let i=0;i<10;i++){const t=i*Math.PI/5;b.rod([x,y+r,0],[x+(r-.04)*Math.cos(t),y+r+(r-.04)*Math.sin(t),0],.004,0xc9ccce,K.room)}}
 ring(-.5,.2);ring(.5,.2);const bar=(p,q,w=.032,c=0xf0efea)=>b.rod(p,q,w,c,K.room)
 bar([.42,y+.46,0],[-.2,y+.47,0],.042);bar([-.2,y+.47,0],[-.17,y+.2,0]);bar([-.17,y+.2,0],[-.5,y+.2,.04]);bar([-.2,y+.42,0],[-.5,y+.2,-.04]);bar([.42,y+.46,0],[.5,y+.2,.05]);bar([.42,y+.46,0],[.37,y+.98,0],.036)
 bar([-.2,y+.47,0],[-.26,y+.86,0],.03,0x202124);b.box(-.38,-.13,y+.86,y+.91,-.06,.06,0x6a3a22,K.room);bar([.37,y+.98,-.27],[.37,y+.98,.27],.026,0x202124);b.round(-.17,.03,y+.19,y+.21,.07,.07,0x77797b,K.room,14);bar([-.17,y+.2,.06],[-.08,y+.08,.09],.018,0x26272a);b.main()
}
function shop(b){
 b.main().floor(ground)
 const top=2.98,wall=0xe4e1da
 b.flat(-133.8,-124.1,139.6,145.05,ground,0x91887c,K.tile,2);b.flat(-134.36,-124.4,145.05,149.86,ground,0x91887c,K.tile,2);b.flat(-130.4,-120.5,137.5,139.6,ground,0x91887c,K.tile,2)
 b.panel([-133.78,139.7],[-133.78,145.0],ground,top,wall,K.room);b.box(-134.36,-133.78,ground,top,145.0,145.12,wall,K.room)
 b.panel([-130.36,137.5],[-120.5,137.5],ground,top,0xcfcfc6,K.room);b.panel([-120.5,137.5],[-120.5,139.4],ground,top,wall,K.room);b.box(-124.1,-120.5,ground,top,139.35,139.5,wall,K.room)
 b.panel([-124.1,139.5],[-124.1,144.6],ground,top,wall,K.room);b.box(-124.55,-124.1,2.45,top,144.6,146.75,wall,K.room)
 for(const [a,c]of [[-129.41,-128.49],[-126.84,-125.92]]){b.box(a-.08,c+.08,ground,2.22,137.5,137.54,0x868c8e,K.room);b.box(a,(a+c)/2-.004,ground,2.12,137.54,137.55,steel,K.room);b.box((a+c)/2+.004,c,ground,2.12,137.54,137.55,steel,K.room)}
 // 白い細幅格子と、正面側だけの濃い木の格子。
 b.flat(-134.4,-124.1,139.76,149.86,3.12,0x24211f,K.black);b.flat(-130.4,-120.4,137.4,139.76,3.12,0x24211f,K.black)
 for(let i=0;i<24;i++)b.box(-133.8,-124.1,2.86,2.96,139.95+i*.24,140.01+i*.24,0xefeeea,K.room)
 for(let i=0;i<10;i++)b.box(-134.3+i*1.12,-134.24+i*1.12,2.8,3.1,145.9,149.8,0x5a3f2d,K.room);for(let i=0;i<4;i++)b.box(-134.3,-124.15,2.8,3.1,146.1+i*1.15,146.16+i*1.15,0x5a3f2d,K.room)
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)b.round(-132.6+i*1.9,140.6+j*2.05,2.8,2.83,.06,.06,0xffefd0,K.glow,10,1.1)
 shelving(b,-133.78,142.05,-Math.PI/2,4,11,['gift','mug','box','scarf','box']);shelving(b,-124.12,141.95,Math.PI/2,5,41,['gift','scarf','mug','box','rabbit'])
 table(b,-131.05,-130.3,142.45,144.85,.82,71,['dog','box','mug','dog']);table(b,-128.55,-128.05,143.1,144.85,.95,83,['rabbit','box'])
 table(b,-132.24,-129.86,146.68,147.44,.78,91,['bear','bear','box','bear']);table(b,-128.05,-126.17,146.68,147.44,.72,101,['scarf','box','gift']);bicycle(b,-127.1,147.06,.75)
 for(const [u0,seed,t]of [[-133.0,113,'mug'],[-127.2,131,'rabbit']])for(let i=0;i<4;i++){const x=u0+i*.57,h=.6+.12*(i&1);b.floor(ground).box(x,x+.52,ground,h,148.92,149.4,i&1?oak:white,K.room);goods(b,x+.26,h,149.16,.44,.2,seed+i,i&1?'box':t)}
 // 精算台と背後の仕切り。
 b.box(-127.55,-124.72,ground,1.0,140.35,140.8,0x4a3b33,K.room);b.box(-127.6,-124.68,1.0,1.05,140.3,140.85,0xefeee9,K.room);b.box(-128.1,-124.35,ground,2.5,139.55,139.75,0x20385f,K.room)
 for(const x of [-127,-125.7]){b.box(x-.15,x+.15,1.06,1.3,140.5,140.53,0x15171a,K.room);b.box(x-.13,x+.13,1.08,1.28,140.53,140.535,0xcfe2f4,K.glow,.85)}
 b.sign('gift',-126.55,-125.85,1.62,2.32,139.755,30)
 b.box(-124.5,-124.2,ground,1.9,146.75,149.45,oak,K.room);for(const y of [.6,1.0,1.4])b.box(-124.62,-124.5,y,y+.02,146.8,149.4,0xf1efe9,K.room)
 plant(b,-133.45,145.4,ground,1.4,17)
 // 正面右の濃紺の案内。読めた階名だけを両語で描く。
 b.box(-131.62,-130.86,.33,2.66,149.55,149.6,0x23265f,K.room);b.sign('totem',-131.6,-130.88,.35,2.64,149.605,30)
 glassFront(b)
}
// 二つの売店戸と食堂の側面。既存の一体面を外した箇所に、同じ見付けの框と開いた戸を戻す。
function glassFront(b){
 b.main().floor(0)
 const post=(u0,u1,y0,y1,d0,d1)=>b.box(u0,u1,y0,y1,d0,d1,frame,K.porch)
 for(const u of [-134.36,-130.24,-127.9,-124.5])post(u,u+.06,.02,3.15,149.8,149.88)
 for(const [a,c]of [[-134.3,-130.2],[-127.88,-124.44]]){post(a,c,.02,.14,149.81,149.87);post(a,c,2.62,2.7,149.81,149.87);post(a,c,3.07,3.15,149.81,149.87)}
 post(-130.2,-127.88,2.62,2.72,149.81,149.87);post(-130.2,-127.88,3.07,3.15,149.81,149.87)
 for(const u of [-130.17,-127.93]){for(const [d0,d1]of [[149.92,150.0],[150.88,150.96]])post(u-.025,u+.025,.03,2.6,d0,d1);for(const [y0,y1]of [[.03,.15],[2.49,2.6]])post(u-.025,u+.025,y0,y1,150,150.88);b.rod([u+(u<-129?.05:-.05),.75,150.76],[u+(u<-129?.05:-.05),1.9,150.76],.032,0xc49a57,K.porch)}
 for(const d of [145.12,145.86,148.16,149.76])post(-134.4,-134.32,.02,3.15,d,d+.06)
 for(const [a,c]of [[145.18,145.86],[148.22,149.76]]){post(-134.39,-134.33,.02,.14,a,c);post(-134.39,-134.33,2.62,2.7,a,c);post(-134.39,-134.33,3.07,3.15,a,c)}
 post(-134.39,-134.33,2.62,2.72,145.92,148.16);post(-134.39,-134.33,3.07,3.15,145.92,148.16)
 for(const d of [145.89,148.19]){for(const [u0,u1]of [[-134.5,-134.42],[-135.46,-135.38]])post(u0,u1,.03,2.6,d-.025,d+.025);for(const [y0,y1]of [[.03,.15],[2.49,2.6]])post(-135.38,-134.5,y0,y1,d-.025,d+.025)}
 for(const d of [149.9,151.9,154.04])post(-124.45,-124.37,.02,3.15,d,d+.06);for(const y of [.02,2.62,3.07])post(-124.44,-124.38,y,y+.1,149.9,154.1)
 b.floor(0).box(-130.2,-127.88,.003,.03,149.8,149.95,0x8e9294,K.porch);b.box(-134.45,-134.3,.003,.03,145.9,148.2,0x8e9294,K.porch)
}

function chair(b,u,d,y,angle,color,h=.46,wood=0x3b2d23,back=color,deep=.22){
 b.wall(u,d,angle).floor(y)
 for(const x of [-.18,.18])for(const z of [-.18,.18])b.rod([x*1.1,y,z*1.1],[x,y+h,z],.026,wood,K.room)
 b.box(-.22,.22,y+h,y+h+.055,-.21,.21,color,K.room);b.box(-.21,.21,y+h+.42-deep,y+h+.42,-.23,-.19,back,K.room);for(const x of [-.19,.19])b.rod([x,y+h,-.2],[x,y+h+.42,-.22],.024,wood,K.room);b.main()
}
function restaurant(b){
 b.main().floor(ground)
 const top=2.98,wall=0x34504a
 b.flat(-124.4,-113.98,144.6,154.93,ground,0x9b7d5a,K.tile,1)
 b.panel([-124.1,144.6],[-119.04,144.6],ground,top,wall,K.room);b.panel([-119.04,144.6],[-119.04,149.5],1.18,top,wall,K.room)
 b.box(-124.35,-114.05,.01,.4,154.86,154.93,0x2f3b38,K.room)
 b.panel([-119.04,149.5],[-114.17,149.5],ground,top,wall,K.room);b.panel([-114.17,149.5],[-114.17,154.93],ground,top,0x8a4f37,K.room);b.box(-124.5,-124.05,ground,top,149.6,149.95,wall,K.room)
 b.flat(-124.4,-114,144.5,154.93,3.1,0x2b2522,K.black)
 b.panel([-124.4,154.9],[-113.98,154.9],3.0,3.62,0x2f3b38,K.room)
 for(let i=0;i<20;i++)b.box(-124.3+i*.52,-124.25+i*.52,2.84,2.94,144.7,154.8,0x7a5638,K.room)
 // 図面のL字の提供台と、奥の厨房への開口。
 b.box(-119.3,-118.95,ground,1.08,144.7,149.7,0x3e5b53,K.room);b.box(-119.38,-118.85,1.08,1.13,144.65,149.8,0xdad6cb,K.room);b.box(-119.3,-117.3,ground,1.08,149.35,149.7,0x3e5b53,K.room);b.box(-119.38,-117.2,1.08,1.13,149.3,149.8,0xdad6cb,K.room)
 b.panel([-117.6,144.7],[-117.6,149.5],1.1,top,0xc9c4b6,K.room);for(let i=0;i<4;i++)b.box(-117.75,-117.61,1.35+i*.36,1.38+i*.36,145,149,oak,K.room)
 for(const [i,[u,d]]of diningTables.entries()){
  const y=ground,wide=i>9,s=.36;b.floor(y).box(u-s,u+s,y+.71,y+.745,d-.35,d+.35,0xb58a5b,K.room);b.round(u,d,y,y+.03,.24,.22,0x26262a,K.room,14);b.rod([u,y,d],[u,y+.72,d],.06,0x26262a,K.room)
  b.round(u-.08,d+.05,y+.745,y+.83,.035,.035,0xe9ece8,K.room,9);b.box(u+.08,u+.16,y+.745,y+.86,d-.06,d+.02,0xb9382c,K.room)
  if(wide){chair(b,u-.55,d,y,-Math.PI/2+Math.PI,0xc79a32)}else{chair(b,u,d-.55,y,0,0xc79a32);chair(b,u,d+.55,y,Math.PI,0xc79a32)}
  if(i>3&&i<8||i===8)b.round(u,d,1.92,2.12,.17,.06,0x2c4a43,K.room,16),b.round(u,d,1.9,1.925,.1,.1,0xffdba0,K.glow,12,1.1),b.rod([u,2.12,d],[u,3.05,d],.01,0x15171a,K.black)
 }
 b.floor(ground).box(-114.72,-114.2,ground,.46,149.75,154.6,0x7c3b2b,K.room);b.box(-114.36,-114.2,.46,1.08,149.75,154.6,0x8c4632,K.room)
}

function bar(b){
 b.main().floor(upper)
 const y=upper,top=7.95,left=-123.64,right=-114.15,back=144.82,front=154.86,navy=0x20343c
 b.flat(left,right,144.4,front,y,0xa48f7b,K.deck,1)
 // 酒棚と扉は低い天井の奥まった所にあり、その手前の上部を黒い細波の壁が横切る。
 const brow=147.88,low=y+2.62,holes=[[.94,3.08,y,y+2.5],[3.75,8.45,y,low]]
 b.opened([left,back],[right,back],y,y+2.92,holes,navy,K.room)
 for(const u of [left,right])b.panel([u,back],[u,brow],y,y+2.92,navy,K.room)
 b.flat(left,right,back,brow,y+2.92,0x1a1c1e,K.room);b.panel([left,brow],[right,brow],low,top,0x2b3032,K.room);b.flat(left,right,brow-.12,brow,low,0x1a1c1e,K.room);b.panel([left,brow-.12],[right,brow-.12],low,y+2.92,0x1a1c1e,K.room)
 for(let i=0;i<80;i++)b.box(left+i*.119,left+.055+i*.119,low,top,brow,brow+.03,0x3a4144,K.room)
 // 扉の左の袖壁。平面図の細長い枠に当たる。
 b.box(left,-121.9,y,low,147.1,brow,0x2b3032,K.room);for(let i=0;i<14;i++)b.box(left+i*.119,left+.055+i*.119,y,low,brow,brow+.03,0x3a4144,K.room)
 for(const u of [-122.2,-119.9,-117.65,-115.3]){b.box(u-.2,u+.2,y+2.92,y+3.2,brow+.09,brow+.36,0x101113,K.room);b.rod([u,y+3.06,brow],[u,y+3.06,brow+.12],.06,0x101113,K.room)}
 // 鏡の天井は客席側だけ。目地と埋込みの灯り。
 b.flat(left,right,brow,front,top,0xffffff,K.mirror,1);for(let i=1;i<8;i++)b.box(left+i*1.19,left+i*1.19+.008,top-.006,top,brow,front,0x26292b,K.room);for(let i=1;i<6;i++)b.box(left,right,top-.006,top,brow+i*1.16,brow+i*1.16+.008,0x26292b,K.room)
 for(const d of [149.0,151.4,153.6])for(const u of [-122.6,-120.1,-117.7,-115.2])b.round(u,d,top-.02,top-.008,.055,.055,0xfff0d6,K.glow,12,1.1)
 // 東西の壁はどちらも白板と鏡の寄せ張り。並びは写真から読める割合に合わせた推定で、同じ種類は二枚まで続く。
 const mix=seeded(3201)
 for(const [u,s]of [[left,1],[right,-1]]){
  b.panel([u+.002*s,brow],[u+.002*s,front],y,top,0x1c1c1b,K.room)
  for(let j=0;j<6;j++){let last=-1,run=0;for(let i=0;i<11;i++){
   const d=brow+i*.6345,h=y+j*.597;let white=mix()<.52?1:0;if(white===last&&run>1)white=1-white;run=white===last?run+1:1;last=white
   if(white)b.box(Math.min(u,u+.03*s),Math.max(u,u+.03*s),h+.003,h+.594,d+.003,d+.631,0xe5e5e1,K.room);else b.panel([u+.01*s,d],[u+.01*s,d+.6345],h,h+.597,0xffffff,K.mirror,1)
  }}
 }
 // 縦格子の冷風機が二台、穴あき板の手前に立つ。
 for(const u of [-120.45,-116.5]){b.box(u-.34,u+.34,y+.02,y+1.98,154.2,154.66,0xb4b2ac,K.room);for(let i=0;i<12;i++)for(const [l,h]of [[.3,.98],[1.16,1.86]])b.box(u-.29+i*.05,u-.263+i*.05,y+l,y+h,154.185,154.2,0x4c4a45,K.room);b.box(u-.34,u+.34,y+1.02,y+1.13,154.18,154.2,0x1e1f1e,K.room)}
 // 正面は穴あき折板の裏側と赤い縦柱。内と外の光を同じ穴から通す。
 b.panel([left,front],[right,front],y+.95,top,0xffffff,K.mesh,1);b.box(left,right,y,y+.95,front-.09,front,0xd8d3c8,K.room);b.box(left,right,y+.95,y+.99,front-.13,front,0xe7e4dc,K.room)
 for(const u of [-121.8,-119.2,-116.6])b.box(u-.05,u+.05,y+.99,top,front-.08,front-.02,0xc3302b,K.room);for(const h of [2.1,3.0])b.box(left,right,y+h,y+h+.035,front-.06,front-.02,0xb9bcbc,K.room)
 // 酒棚。深緑の枠に温かい間接光、色の違う瓶、銘板。
 const s0=-119.89,s1=-115.19,w=(s1-s0)/6;b.panel([s0,144.42],[s1,144.42],y,y+2.62,0x8f9a86,K.room);b.flat(s0,s1,144.42,back,y+2.62,0x7a4e2b,K.room)
 for(let i=0;i<=6;i++)b.box(s0+i*w-.025,s0+i*w+.025,y+.9,y+2.62,144.43,144.8,0x20292b,K.room)
 for(const h of [.92,1.38,1.86,2.28])for(let i=0;i<6;i++){b.box(s0+i*w,s0+(i+1)*w,y+h,y+h+.03,144.43,144.78,0x20292b,K.room);b.box(s0+i*w+.04,s0+(i+1)*w-.04,y+h+.035,y+h+.05,144.43,144.45,0xffb45a,K.glow,1.2)}
 const r=seeded(1820);for(const [j,h]of [.95,1.41,1.89,2.31].entries())for(let i=0;i<6;i++){if((i===2||i===3)&&(j===1||j===2))continue;for(let k=0;k<7;k++){const x=s0+i*w+.09+k*.093,c=[0xa84a1c,0xc97a2a,0x37543a,0x7c1f1b,0xd9b45f,0x2b3c5a][Math.floor(r()*3)+(j?0:Math.floor(r()*4))];const H=j===3?.2:.26;b.round(x,144.62,y+h,y+h+H*.66,.031,.031,c,K.room,8);b.round(x,144.62,y+h+H*.66,y+h+H,.026,.012,c,K.room,8);b.box(x-.026,x+.026,y+h+.05,y+h+.12,144.65,144.655,k%2?0xf0e7cf:0x1a1a1c,K.room)}}
 b.box(s0+2*w-.03,s0+4*w+.03,y+1.4,y+2.2,144.79,144.84,0xb17a42,K.room);b.sign('bar',s0+2*w,s0+4*w,y+1.43,y+2.17,144.845,30)
 // 図面のコの字の台。橙褐色の縦板と黒い天板。
 const counter=(u0,u1,d0,d1)=>{b.box(u0,u1,y,y+1.06,d0,d1,0x8f5a2e,K.room);b.box(u0-.05,u1+.05,y+1.06,y+1.11,d0-.05,d1+.05,0x25282b,K.room)}
 counter(-119.8,-115.42,147.22,147.86);counter(-119.8,-119.12,145.6,147.22)
 for(let i=0;i<34;i++)b.box(-119.78+i*.129,-119.68+i*.129,y+.05,y+1.0,147.86,147.885,0xb26e37,K.room);for(let i=0;i<17;i++)b.box(-119.825,-119.8,y+.05,y+1.0,145.62+i*.129,145.72+i*.129,0xb26e37,K.room);b.box(-119.8,-115.42,y+1.02,y+1.04,147.89,147.91,0xffa449,K.glow,1)
 for(const x of [-118.9,-117.95,-116.4]){b.box(x-.03,x+.03,y+1.11,y+1.5,147.45,147.51,steel,K.room);b.box(x-.12,x+.12,y+1.44,y+1.5,147.44,147.52,steel,K.room)}
 b.box(-119.65,-119.28,y+1.11,y+1.52,145.75,146.3,0x16181b,K.room);for(let i=0;i<18;i++)b.round(-118.6+i*.13,147.35,y+1.11,y+1.22,.03,.036,0xdfe9e8,K.room,8)
 for(const u of [-118.7,-117.9])b.box(u,u+.72,y+.02,y+.86,144.86,145.3,0x101316,K.room),b.box(u+.05,u+.67,y+.1,y+.78,145.3,145.305,0x9ed4e6,K.glow,.75)
 for(let i=0;i<7;i++)b.box(left,right,y+2.7+.0,y+2.86,145.2+i*.42,145.26+i*.42,i<6?0x3a2a22:navy,K.room)
 for(const [i,u]of [-122,-119.2,-117.4,-115.6].entries())b.round(u,147.4,y+2.45,y+2.68,.04,.04,0xe8e5dc,K.room,10),b.round(u,147.4,y+2.44,y+2.45,.035,.035,0xffedc7,K.glow,10,1.2+.01*i)
 // 丸い高卓、赤い座面の椅子、低い肘掛け椅子。
 for(const [u,d]of barTables){b.floor(y);b.round(u,d,y,y+1.02,.26,.1,0x15171a,K.room,18);b.round(u,d,y+1.02,y+1.05,.39,.4,0x1b1d20,K.room,24)
  for(const [dx,dz,a]of [[-.62,0,Math.PI/2+Math.PI],[.62,0,Math.PI/2]])chair(b,u+dx,d+dz,y,a,0x8a3a2a,.72,0x17191b,0x17191b,.11)}
 for(const [u,d]of lounge){b.floor(y);b.round(u,d,y+.4,y+.43,.36,.36,0x1d2023,K.room,20);b.rod([u,y,d],[u,y+.4,d],.05,0x1d2023,K.room)
  for(const s of [-1,1]){b.wall(u+s*.62,d,s*Math.PI/2).floor(y);b.box(-.3,.3,y+.3,y+.44,-.3,.3,0xd9d2c5,K.room);b.box(-.3,.3,y+.44,y+.86,-.34,-.22,0xcfc6b7,K.room);b.box(-.2,.2,y+.46,y+.74,-.22,-.14,0x7c5a46,K.room);for(const x of [-.34,.34]){b.rod([x,y,-.3],[x,y+.62,-.3],.03,0x17191b,K.room);b.rod([x,y,.3],[x,y+.62,.3],.03,0x17191b,K.room);b.rod([x,y+.62,-.32],[x,y+.62,.32],.04,0x17191b,K.room)}b.main()}}
 plant(b,-123.2,154.3,y,1.7,51);plant(b,-114.6,154.35,y,1.6,57);plant(b,-114.6,148.5,y,1.7,63);plant(b,-118.4,154.4,y,1.1,69)
 for(const [u,d]of [[-122,152.2],[-119,150.4],[-116.3,152.4],[-119.4,153.6]])for(let i=0;i<5;i++)b.rod([u,top,d],[u+.22*Math.cos(i*1.3),top-.35-.05*i,d+.22*Math.sin(i*1.3)],.03,0x4d7a3e,K.room)
}
export function publicRooms(b){exitLobby(b);staircase(b);shop(b);restaurant(b);bar(b)}
// 透明部。売店側面と食堂側面、開いた戸だけ。
export function panes(b){
 b.main()
 const pane=(u0,d0,u1,d1,y0,y1,tint=0)=>b.panel([u0,d0],[u1,d1],y0,y1,[1,1,1],tint,1)
 for(const [a,c]of [[145.18,145.86],[148.22,149.76]]){pane(-134.36,a,-134.36,c,.14,2.62);pane(-134.36,a,-134.36,c,2.7,3.07)}pane(-134.36,145.92,-134.36,148.16,2.72,3.07)
 for(const d of [145.89,148.19])pane(-135.38,d,-134.5,d,.15,2.49)
 for(const u of [-130.17,-127.93])pane(u,150,u,150.88,.15,2.49)
 for(const u of [-140.05,-137.92])pane(u,144.99,u,145.9,.16,2.5)
 for(const [a,c]of [[149.96,151.9],[151.96,154.04]]){pane(-124.41,a,-124.41,c,.12,2.62);pane(-124.41,a,-124.41,c,2.72,3.07)}
 for(const u of [-122.68,-120.58])pane(u,143.2,u,144.05,upper+.1,upper+2.34)
}
