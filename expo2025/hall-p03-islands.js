// P03 中央の楕円3棟(24〜29)、売店の島6つ、奥の台形の売店2つ。座標は館内の u(東) と d(奥)。
import {K} from './hall-p03-kit.js'
import {ovals,splits,islands,corners,nations,smooth} from './hall-p03-plan.js'

export function centre(k,p,x){
 const {part,box,wall,cyl,lathe,ball,rod,poly,print,sheet,vitrine,block,round,inner,mobile}=k,{pic,facade,ribbon,mural,arc,bowl,basket,pot,carving,beast,easel,picket}=x
 const white=0xefedea,black=0x17181b,TAU=Math.PI*2
 const mean=a=>a.reduce((s,q)=>[s[0]+q[0]/a.length,s[1]+q[1]/a.length],[0,0])
 function pad(pts,c,kind=K.carpet,y=.041){const m=mean(pts);for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];poly([[m[0],y,m[1]],[a[0],y,a[1]],[b[0],y,b[1]]],c,kind)}}
 // 楕円を区切り線で二つに分け、床の仕上げを変える
 function halves(id,top,low){
  const e=smooth(ovals[id],4),u=splits[id].reduce((s,q)=>s+q[0]/2,0)
  const cut=f=>{const o=[];for(let i=0;i<e.length;i++){const a=e[i],b=e[(i+1)%e.length];if(f(a))o.push(a);if(f(a)!==f(b)){const t=(u-a[0])/(b[0]-a[0]);o.push([u,a[1]+(b[1]-a[1])*t])}}return o}
  pad(cut(q=>q[0]>u),...top);pad(cut(q=>q[0]<=u),...low);return u
 }
 const tv=(slot,a,b,y)=>pic(slot,a,b,y,{tv:true})
 // 壁に沿う低い白い台
 const ledge=(pts,h,d,c=white)=>{for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]);box((a[0]+b[0])/2,(a[1]+b[1])/2,.03,L+d*.3,d,h-.03,c,K.paint,t);block((a[0]+b[0])/2,(a[1]+b[1])/2,L,d,t)}}
 const along=(pts,n,f)=>{const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));for(let j=0;j<n;j++){const v=d.at(-1)*(j+.5)/n;let i=1;while(d[i]<v)i++;const t=(v-d[i-1])/(d[i]-d[i-1]);f(pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t,j)}}
 const inward=(pts,m,e)=>pts.map(([u,d])=>{const L=Math.hypot(m[0]-u,m[1]-d);return [u+(m[0]-u)*e/L,d+(m[1]-d)*e/L]})

 part('楕円の床と壁')
 const u1=halves('upper',[0x9ea3a6],[0x585b5f]),u2=halves('middle',[0xc8b79b],[0xb98f5e,K.plank]),u3=halves('lower',[0xb7add9],[0xe2dfda])
 const sky=0xa6dbe8,blue=0x1f4f8f
 // 24 コソボ: 淡い青の曲面と白い厚壁
 const kos=smooth([[55.0,27.75],[57.3,27.75],[59.0,26.9],[59.85,25.2],[59.9,23.9]],3).slice(0,13),kw=kos.filter(q=>q[0]>54.9&&q[1]>23.7)
 ribbon(kw,.03,3.15,.14,sky);wall(u1+.1,20.4,u1+.1,26.3,.03,3.15,.12,sky)
 for(const [a,b] of [[[59.9,23.9],[59.6,20.8]],[[59.6,20.8],[58.4,18.5]]])wall(...a,...b,2.55,3.15,.32,sky,K.paint,false)
 wall(58.4,18.55,57.7,18.0,.03,3.15,.3,sky)
 inner(55.95,18.75,.12,()=>{box(0,0,.03,2.1,.42,3.2,white);block(0,0,2.1,.42);print('m_newborn',[-.95,-.21],[.95,-.21],.7,2.4);print('m_newborn',[.95,.21],[-.95,.21],.7,2.4)})
 // 25 パプアニューギニア: 海の壁画と曲面の多画面
 wall(u1-.03,20.4,u1-.03,26.3,.03,3.4,.12,0x3d6fae);print('m_reef',[u1-.1,26.3],[u1-.1,20.4],.03,3.4)
 const png=smooth([[47.6,25.6],[48.5,26.9],[50.4,27.5],[52.2,27.7],[53.7,27.6]],3).slice(0,13).filter((q,i)=>i<12);ribbon(png,.03,3.5,.14,0x2a5f8f);mural('m_reef',png,.03,3.5,{off:.085})
 // 26 ウガンダ: 白い曲面、上に黄・赤・黒
 wall(u2+.1,20.6,u2+.1,27.2,.03,2.9,.12,white);const uga=smooth([[38.0,27.75],[40.6,27.2],[42.9,26.0],[44.4,24.2]],4).slice(0,13);ribbon(uga,.03,2.9,.14,white)
 for(const [c,y] of [[black,2.9],[0xf0c21a,3.0],[0xd2222b,3.1]]){wall(u2+.1,20.6,u2+.1,27.2,y,y+.1,.15,c,K.paint,false);ribbon(uga,y,y+.1,.17,c,K.paint,false)}
 // 27 バルバドス: 青い羽目板の酒場、白い下見板の小屋、投影
 wall(u2-.04,22.2,u2-.04,27.2,.03,3.3,.12,0x16305e);print('h_barbados',[u2-.11,26.6],[u2-.11,22.4],1.1,3.26)
 const shed=[[30.4,25.7],[32.9,27.6]];wall(...shed[0],...shed[1],.03,2.75,.16,0xf1efea);for(let i=0;i<14;i++)wall(...shed[0],...shed[1],.2+i*.18,.215+i*.18,.19,0xc9c6bf,K.paint,false);for(let i=0;i<2;i++)wall(shed[0][0]-.15,shed[0][1]-.1+i*.1,shed[1][0]+.1,shed[1][1]+.1,2.75+i*.09,2.83+i*.09,.5-i*.16,0xb5b2aa,K.deck,false)
 wall(33.1,27.7,36.9,27.65,.03,3.3,.16,0x232629);pic('s_barbados',[33.6,27.59],[36.4,27.59],.95,{lit:true})
 // 28 セントクリストファー・ネービス: 白いアーチと青い壁
 wall(u3+.08,20.2,u3+.08,27.5,.03,2.9,.12,blue)
 inner(22.1,19.25,.12,()=>{facade({s0:0,s1:4.1,q:0,t:.34,top:3.35,cx:1.75,a:1.1,yOf:u=>1.45+.95*Math.sqrt(Math.max(0,1-u*u)),color:0xf0f0ef,n:14});print('h_stkitts',[2.98,-.0],[4.06,-.0],2.2,2.8);print('h_stkitts',[1.0,0],[2.5,0],2.46,3.3)})
 // 29 北マケドニア: 白い面と赤い円の床
 wall(u3-.06,19.5,u3-.06,27.4,.03,2.7,.12,white);const nm=smooth([[15.3,25.9],[16.3,27.1],[18.3,27.75],[20.0,27.8]],3).slice(0,10);ribbon(nm,.03,2.7,.14,white)
 poly(Array.from({length:26},(_,i)=>[17.3+1.75*Math.cos(i*TAU/26),.052,21.4+1.75*Math.sin(i*TAU/26)]),0xc01f2c,K.carpet)

 part('楕円の展示',38)
 const kc=[57,23]
 tv('s_people',[u1+.18,22.0],[u1+.18,23.6],1.35);const ki=inward(kw,kc,.35);ledge(ki,.82,.5);along(ki,9,(u,d,i)=>{i%3===0?lathe(u,d,.82,[[.1,0],[.03,.05],[.08,.16],[0,.2]],0xc9ced3,9,K.metal):i%3===1?bowl(u,d,.82,.12,0xb9bec4):p.goods(u-.1,d,u+.1,d,.82,2,[0x1f3f9a,0xd9a441],.12,.08)})
 tv('s_city',[57.5,27.62],[58.75,26.95],1.4);p.mannequin(58.2,24.2,0xc3c8cd,0xb4babf,{yaw:.9});p.plinth(56.6,22.0,1.5,.6,.84);vitrine(56.6,22,.84,1.46,.56,.3);for(let i=0;i<6;i++)bowl(56.05+i*.22,22,.84,.075,0xd2d6da);p.standSign(55.0,21.2,1.57)
 p.framed('m_newborn',[u1+.17,24.3],[u1+.17,25.5],1.1,1.93)
 // PNG の多画面、台、葉の円卓
 const pc=[50.6,23.5],pi=inward(png,pc,.36);ledge(pi,.8,.5);along(pi,15,(u,d,i)=>i%3?p.bottle(u,d,.8,[0x5b2f16,0xc98a2b,0xe9e2cf][i%3],.2):basket(u,d,.8,.11,.14,0x8a5a34))
 for(const [slot,a,b,y] of [['s_forest',[48.05,26.0],[49.2,27.0],1.15],['s_village',[49.4,27.12],[51.0,27.52],1.1],['s_coast',[51.15,27.52],[52.7,27.58],1.1],['s_fall',[48.3,26.3],[49.6,27.15],2.15],['s_bird',[49.8,27.22],[51.7,27.55],2.12]])tv(slot,a,b,y)
 cyl(50.4,22.7,.03,.95,.95,.92,0xf3f2ef,24);cyl(50.4,22.7,.95,1.05,1.05,.04,0xe5e2db,24);round(50.4,22.7,1.05);p.bush(50.4,22.7,1.0,1.4,1.4,.75,52,0x3f7d35,[0xd8372f,0xe8872b]);for(let i=0;i<12;i++){const t=i*TAU/12;p.bottle(50.4+.88*Math.cos(t),22.7+.88*Math.sin(t),.99,[0x6b3a1a,0xe9b93a,0x2f6fb0][i%3],.2)}
 p.table(52.3,20.8,1.4,.8,.78,0xf2f1ed);print('s_reef',[51.75,20.39],[52.85,20.39],.79,.8,{lit:true});sheet('s_reef',[[51.75,.79,20.5],[52.85,.79,20.5],[52.85,.79,21.1],[51.75,.79,21.1]],[[0,1],[1,1],[1,0],[0,0]],{lit:true});p.showcase(u1-.5,23.4,.55,2.6,.86,.4,h=>{for(let i=0;i<8;i++)i%2?carving(u1-.5,22.3+i*.3,h,.3):p.mask(u1-.42,22.3+i*.3,h+.2,.26,x.wood[i%4],[-1,0])})
 for(const [u,d] of [[48.3,22.2],[52.9,19.4]])p.plant(u,d,1.5)
 // ウガンダ。画面、籠の盆、木枠の中のゴリラ
 for(const [slot,a,b,y] of [['s_bird',[38.55,27.5],[40.0,27.23],1.15],['s_savanna',[41.0,26.88],[42.3,26.22],1.15],['s_forest',[42.9,25.82],[43.8,24.8],1.25]])tv(slot,a,b,y)
 for(let i=0;i<8;i++)p.plate(u2+.17,21.1+(i%4)*.52,1.55+.5*(i>>2),.21,[[0xd9b04a,0x7a2a1f,0xe9dcc0],[0x2b2723,0xe9dcc0,0x8a4b2a],[0x3f7d45,0xe9dcc0,0xc23a2f]][i%3],[1,0]);pic('m_uganda',[u2+.17,23.5],[u2+.17,25.3],1.35);ledge([[u2+.45,20.8],[u2+.45,25.6]],.78,.5);along([[u2+.45,21],[u2+.45,25.4]],10,(u,d,i)=>i%2?basket(u,d,.78,.13,.17,[0xc9a66b,0x8a4b2a][i%4>>1]):p.bottle(u,d,.78,0x5b3a22,.2))
 p.mannequin(40.6,26.55,0x1f8f7a,0x1f8f7a,{skirt:true});p.mannequin(42.75,25.35,0x8a4b2a,0x8a4b2a,{skirt:true,yaw:.7})
 const G=[42.2,21.7],oak=0xa9784a;for(const [a,b] of [[-1.1,-.85],[1.1,-.85],[1.1,.85],[-1.1,.85]])rod([G[0]+a,.03,G[1]+b],[G[0]+a,2.05,G[1]+b],.05,oak,K.walnut,6);for(const y of [.5,2.05])for(const [a,b,c,d] of [[-1.1,-.85,1.1,-.85],[1.1,-.85,1.1,.85],[1.1,.85,-1.1,.85],[-1.1,.85,-1.1,-.85]])rod([G[0]+a,y,G[1]+b],[G[0]+c,y,G[1]+d],.04,oak,K.walnut,6);block(G[0],G[1],2.3,1.8)
 poly([[G[0]-1.05,.055,G[1]-.8],[G[0]+1.05,.055,G[1]-.8],[G[0]+1.05,.055,G[1]+.8],[G[0]-1.05,.055,G[1]+.8]],0x4f7a34,K.grass)
 const ape=(u,d,h,yaw)=>inner(u,d,yaw,()=>{const c=0x25211f,g=0x3a3532;ball(0,h*.42,0,h*.3,h*.36,h*.27,c,10,K.leaf);ball(0,h*.86,-h*.1,h*.15,h*.18,h*.17,c,9,K.leaf);ball(0,h*.8,-h*.23,h*.09,h*.09,h*.06,g,7);for(const a of [-1,1]){rod([a*h*.27,h*.62,-h*.02],[a*h*.36,.06,-h*.26],h*.1,c,K.leaf,7,h*.075);rod([a*h*.14,h*.2,0],[a*h*.24,.07,-h*.34],h*.1,c,K.leaf,7,h*.08)}});ape(G[0]-.35,G[1]+.1,1.15,.4);ape(G[0]+.55,G[1]-.2,.72,-.5)
 p.bush(G[0],G[1]+.55,.06,1.8,.4,.7,24,0x3f7d35);for(const [u,d] of [[39.6,20.9],[44.0,22.9],[40.4,22.9]])p.plant(u,d,1.5,{n:16});p.stool(39.3,23.8,0x8a5a34,.42,.24);p.stool(39.9,24.4,0x8a5a34,.42,.24)
 // バルバドス。帳場と酒瓶、柵と花
 for(const y of [.85,1.25]){box(u2-.22,24.5,y,.26,4.0,.04,0x24467a,K.walnut)}p.bottles(u2-.24,22.7,u2-.24,26.3,.89,20,[0xc98a2b,0x5b2f16,0xe9d9a0,0x8a1f1f],.28);box(u2-1.35,24.5,.03,.55,3.8,1.02,0x1d3f77,K.walnut);box(u2-1.35,24.5,1.05,.68,4.0,.05,0xc79f6b,K.walnut);block(u2-1.35,24.5,.68,4.0);block(u2-.3,24.5,.5,4.4);k.solids.push({a:k.place(u2-1.35,22.6),b:k.place(u2-.1,22.6),h:.05},{a:k.place(u2-1.35,26.5),b:k.place(u2-.1,26.5),h:.05})
 for(let i=0;i<4;i++){const d=23+i;cyl(u2-2.0,d,.72,.18,.18,.05,0xc79f6b,12,K.walnut);rod([u2-2.0,.03,d],[u2-2.0,.72,d],.03,black);round(u2-2.0,d,.19)}
 tv('s_dance',[31.05,26.05],[32.35,27.05],1.0);picket(33.2,26.9,36.4,26.9);p.bush(34.8,27.22,.06,2.9,.35,.45,34,0x3f7d35,[0xd8372f,0xf0c23a,0xe07ab0]);k.solids.push({a:k.place(33.2,27.2),b:k.place(36.4,27.2),h:.3})
 inner(30.7,21.6,-.5,()=>{box(0,.05,.03,1.35,.1,2.4,0x1a2f6b);block(0,.05,1.35,.12);print('m_barbmap',[-.62,0],[.62,0],.2,2.3)});inner(33.0,20.6,.1,()=>{box(0,.05,.03,2.1,.1,1.95,0x8fb9d6);block(0,.05,2.1,.12);print('m_barbados',[-1,0],[1,0],.72,1.85);print('s_barbados',[1,.1],[-1,.1],.72,1.85)})
 p.cafe(32.2,23.4,0xc79f6b,.74,.38);p.cafe(33.6,24.6,0xc79f6b,.74,.38);for(const [u,d,y] of [[31.6,23.3,1.6],[32.8,23.2,-1.4],[33.9,25.2,3]])p.chair(u,d,y,0x24467a);p.plant(30.6,24.0,1.8,{pot:0x5a3a28})
 // セントクリストファー・ネービス。衣装の台、円柱の画面、曲がった机、緑のロボット
 cyl(22.4,25.6,.03,.95,.95,.26,0xf4f3f1,28);round(22.4,25.6,.96);for(const [a,b,c,e] of [[-.42,0,0x1b1b1e,0xc8202b],[.42,.05,0xc8202b,0x1b1b1e]]){p.mannequin(22.4+a,25.6+b,c,e,{y:.29,solid:false});for(let i=0;i<7;i++){const t=.3+i*.4;rod([22.4+a+.08*Math.cos(t),2.08,25.6+b],[22.4+a+.27*Math.cos(t),2.08+.34*Math.sin(t),25.6+b+.03],.018,[0xd8242f,0x1b1b1e,0xf0c23a][i%3],K.cloth,4,.004)}}
 cyl(24.5,22.9,.03,.42,.42,3.3,0xdfeaf2,24);round(24.5,22.9,.42);for(let i=0;i<14;i++){const t=i*TAU/14,v=t+TAU/14,q=.43;print('s_sea',[24.5+q*Math.cos(v),22.9+q*Math.sin(v)],[24.5+q*Math.cos(t),22.9+q*Math.sin(t)],2.35,3.2,{lit:true,off:.003,crop:[1-(i+1)/14,0,1-i/14,1]})}tv('s_coast',[23.9,22.42],[25.1,22.42],1.2)
 for(let i=0;i<7;i++){const t=-.5+i*.42,c=[24.5+1.35*Math.cos(t),22.9+1.35*Math.sin(t)];box(...c,.68,.6,.62,.06,0xf4f3f1,K.paint,t);box(...c,.03,.1,.5,.65,0xe4e2de,K.paint,t);block(...c,.6,.62,t)}p.goods(25.7,22.6,25.5,23.7,.74,4,[0x2f7a45,0xf0c23a,0x2b2f3a],.2,.05)
 inner(26.0,26.0,.7,()=>{const c=0x3faf55;box(0,0,.03,.42,.34,.14,0x2b2f33);box(0,0,.17,.34,.26,.62,c);box(0,0,.84,.42,.32,.3,c);for(const a of [-1,1]){ball(a*.1,1.0,-.165,.05,.05,.02,0xf4fbf4,8,K.lamp);rod([a*.2,.7,0],[a*.34,.4,-.08],.045,c,K.paint,6)}block(0,0,.5,.4)})
 tv('s_boat',[u3+.16,21.0],[u3+.16,22.7],1.2);tv('s_sunset',[u3+.16,23.6],[u3+.16,25.3],1.2);for(let i=0;i<9;i++){const d=20.6+i*.7;rod([u3+.4,.05,d],[u3+.42,.5,d],.008,0x3f7d35,K.leaf,3);ball(u3+.42,.52,d,.05,.05,.05,[0xe07ab0,0xf0c23a][i%2],6)}
 // 北マケドニア。都市の模型、白衣の像、円い鏡、赤い卓
 p.plinth(17.3,21.4,1.7,1.7,.78);vitrine(17.3,21.4,.78,1.66,1.66,.42);for(let i=0;i<64;i++){const a=i%8,b=i>>3;if((a===3||b===4)||(a+b)%7===0)continue;const h=.05+.2*((i*13)%7)/7;box(16.62+a*.195,20.72+b*.195,.78,.13,.12,h,(i*5)%4?0xf1f0ec:0x2b2d30)}box(17.3,21.6,.785,1.6,.09,.006,0x3f7fb5)
 cyl(16.6,24.9,.03,.36,.36,.42,0xf4f3f1,16);round(16.6,24.9,.38);lathe(16.6,24.9,.45,[[.24,0],[.2,.5],[.2,.95],[.17,1.2],[.1,1.32],[.12,1.42],[.09,1.56],[0,1.62]],0xeef0f3,14,K.cloth);ball(16.6,1.86,24.79,.06,.08,.04,0xb58a6c,8);for(const y of [.6,.68,1.55])lathe(16.6,24.9,.45+y-.45,[[.215,0],[.215,.02]],0x3a6fb5,14,K.cloth)
 pic('m_skopje',[u3-.12,22.9],[u3-.12,20.9],1.0);pic('m_dancers',[u3-.12,26.5],[u3-.12,24.0],1.1);{const c=[18.0,1.65,27.55];poly(Array.from({length:24},(_,i)=>[c[0]+.5*Math.cos(i*TAU/24),c[1]+.5*Math.sin(i*TAU/24),c[2]]),0xd6dee3,K.metal);for(let i=0;i<24;i++){const f=t=>[c[0]+.53*Math.cos(t),c[1]+.53*Math.sin(t),c[2]-.02];rod(f(i*TAU/24),f((i+1)*TAU/24),.03,0xc8a04a,K.metal,5)}}
 const ni=inward(nm.slice(1),[17.6,23],.36);ledge(ni,.8,.46);along(ni,9,(u,d,i)=>i%2?p.bottle(u,d,.8,[0x5b1420,0x2a3a1c][i%4>>1],.3):bowl(u,d,.8,.11,0xc01f2c));for(const [u,d] of [[18.9,19.6],[19.3,23.4]])p.cafe(u,d,0xc01f2c,1.0,.32);p.mannequin(19.4,25.2,0xf1efe9,0xc01f2c,{skirt:true,yaw:1.57})

 part('島の床と間仕切り')
 const tones=[0x5b5e62,0xe6e4df,0x5b5e62,0xe6e4df]
 for(const o of islands){pad(smooth(o.edge,3),0xa8a6a1);o.walls.forEach(([a,b],i)=>wall(...a,...b,.03,2.45,.12,tones[(i+o.id.charCodeAt(0))%4]))}
 // 各区画の売り場。奥へ向く枠で、客側に帳場、背面に棚を置く
 const goods=[[0x6b3a1a,0xe9b93a,0xe9e2cf],[0xc23a2f,0x2f6fb0,0xf0ede6],[0x3f7d45,0xd9b04a,0x5b3a22],[0x8a4b2a,0xc9a66b,0x2f7a6f]]
 function shop(n,at,yaw,o={}){
  const w=o.w??1.9,c=o.c??0xf1efea,g=goods[n%4]
  inner(...at,yaw,()=>{
   const q0=-.75
   if(!o.bare){box(0,q0,.03,w,.5,.86,c,o.kind??K.paint);box(0,q0,.89,w+.06,.56,.035,o.top??0xd8c3a0,K.walnut);block(0,q0,w+.06,.56)
    for(let i=0;i<Math.round(w/.24);i++){const s=-w/2+.14+i*.24;(i+n)%3===0?basket(s,q0+.05,.925,.09,.13,g[i%3]):(i+n)%3===1?p.bottle(s,q0+.05,.925,g[i%3],.2):p.pack(s,q0+.05,.925,.14,.1,.14+.05*(i%2),g[i%3],i)}}
   o.fn?.(w,q0)
  })
 }
 const yawTo=(m,c)=>Math.atan2(-(c[0]-m[0]),c[1]-m[1])
 // 背面の壁に掛かる絵。間仕切りの面へ置く
 const back=(slot,s0,s1,q,y,h,c=0xe6e4df)=>{box((s0+s1)/2,q+.05,.03,s1-s0+.06,.08,y+h-.0,c);block((s0+s1)/2,q+.05,s1-s0,.08);print(slot,[s0,q],[s1,q],y,y+h)}
 const stall={
  1:{bare:true,fn(){back('flag_palau',-.65,.65,.55,1.35,.87);box(0,-.7,.03,2.1,1.0,.72,0x0f7f8c);block(0,-.7,2.1,1.0);poly([[-.95,.76,-1.12],[.95,.76,-1.12],[.95,.76,-.28],[-.95,.76,-.28]],0x39b7c9,K.wave);print('m_aquaculture',[-.95,-1.2],[.95,-1.2],.1,.72);for(let i=0;i<5;i++)ball(-.7+i*.34,.78,-.8+.2*(i%2),.12,.05,.09,[0x7a5ac0,0x2f8f8a,0xd98a5a][i%3],8,K.lamp)}},
  2:{w:2.0,c:0xb98a5a,kind:K.walnut,fn(){for(const s of [-1,1])for(const q of [-1.0,.5])rod([s,.03,q],[s,2.2,q],.045,0x7a5236,K.walnut,6);for(let i=0;i<6;i++){const c=[0x1f8a41,0xf0c21a,0xc8202b][i%3],a=i/6,b=(i+1)/6;for(const e of [-1,1])poly([[-1.2,2.95-.75*a,-.25+e*a*1.05],[1.2,2.95-.75*a,-.25+e*a*1.05],[1.2,2.95-.75*b,-.25+e*b*1.05],[-1.2,2.95-.75*b,-.25+e*b*1.05]],c,K.cloth)}back('m_vanuatu',-.55,.55,.55,1.0,1.1)}},
  3:{fn(){for(let i=0;i<6;i++)p.plate(-.7+(i%3)*.7,.5,1.45+.55*(i/3|0),.22,[[0xd9b04a,0x1d1c1b,0xe9dcc0],[0x8a4b2a,0xe9dcc0,0x3f7d45]][i%2],[0,-1]);box(0,.55,.03,2.1,.08,2.45,0xe6e4df);block(0,.55,2.1,.08)}},
  4:{c:0x6a4a35,kind:K.walnut,fn(){back('flag_guineabissau',-.6,.6,.55,1.3,.8);for(let i=0;i<4;i++)carving(-.75+i*.5,.25,.03,.9+.2*(i%2),x.wood[i%3]);block(0,.25,1.8,.3)}},
  5:{c:0x1c57b4,fn(){back('m_ocean',-1,1,.55,1.05,1.0,0x1c57b4)}},
  6:{bare:true,fn(){box(0,.55,.03,2.6,.1,2.45,0xf2f1ee);block(0,.55,2.6,.1);for(let i=0;i<20;i++)box(-1.24+i*.13,.47,.03,.05,.08,2.45,0xfaf9f6);p.draped(0,-.7,2.0,.6,.86,'m_weave');for(let i=0;i<7;i++)i%2?bowl(-.8+i*.27,-.7,.87,.1,0xc9a66b):p.goods(-.85+i*.27,-.7,-.7+i*.27,-.7,.87,1,[0xc23a5a,0x2b56b5,0xf0b429],.17,.2)}},
  7:{fn(){back('h_samoa',-1.1,1.1,.55,1.6,.37)}},8:{fn(){back('flag_kosovo',-.6,.6,.55,1.3,.8)}},9:{fn(){back('flag_png',-.6,.6,.55,1.3,.8);p.plant(1.25,-.2,1.2)}},
  10:{bare:true,fn(){const c=arc(0,.75,2.0,2.0,-2.5,-.64,9);for(let i=1;i<c.length;i++){const [a,b]=[c[i-1],c[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]);box((a[0]+b[0])/2,(a[1]+b[1])/2,.03,L+.12,.42,.82,0xa8431d,K.walnut,t);box((a[0]+b[0])/2,(a[1]+b[1])/2,.85,L+.16,.52,.05,0xc4602c,K.metal,t);block((a[0]+b[0])/2,(a[1]+b[1])/2,L+.1,.5,t);i%2?pot((a[0]+b[0])/2,(a[1]+b[1])/2,.9,.1,.2,0xa8431d):p.bottle((a[0]+b[0])/2,(a[1]+b[1])/2,.9,0x5b3a22,.24)}back('m_uganda',-.8,.8,.75,1.2,.85)}},
  11:{c:0xc3c93f,fn(){back('h_grenada',-1,1,.55,1.3,.78);p.plant(1.3,-.1,1.4)}},12:{fn(){back('flag_comoros',-.6,.6,.55,1.3,.8)}},13:{c:0x8d9587,fn(){back('m_rwanda',-1,1,.55,1.4,.38);for(let i=0;i<5;i++)basket(-.8+i*.4,.3,.03,.16,.4+.1*(i%3),[0xe9e2cf,0x1b1a19,0x8a4b2a][i%3]);block(0,.3,1.9,.35)}},
  14:{c:0x8c1d2c,fn(){back('m_leopard',-1.25,1.25,.55,.95,1.0,0x3a1f86)}},15:{c:0x0f7f8c,fn(){back('m_tea',-.7,.7,.55,1.1,1.1,0x0f7f8c)}},
  16:{c:0x1d3f77,fn(){back('h_barbados',-1,1,.55,1.2,1.03,0x16305e)}},17:{c:0xb7add9,fn(){back('h_stkitts',-.8,.8,.55,1.3,.89,0xf0f0ef)}},18:{c:0xc01f2c,fn(){back('flag_nmacedonia',-.6,.6,.55,1.3,.8)}},19:{c:0x1f6fa8,fn(){back('m_pitons',-1,1,.55,1.15,.94,0x2f7fb8)}},
  20:{bare:true,fn(){
   // 白い木格子と多葉アーチの売店。蜂蜜と銀細工
   const c=0xf3f0e8;for(const s of [-1.3,-.44,.44,1.3])box(s,-1.0,.03,.11,.11,2.4,c);for(const s of [-1.3,1.3])box(s,.5,.03,.11,.11,2.4,c);box(0,-1.0,.03,2.7,.5,.86,0xe9dfc8);box(0,-1.0,.89,2.8,.58,.04,0xb98a5a,K.walnut);block(0,-1.0,2.8,.6);box(0,-1.0,2.43,2.8,.16,.62,c);print('h_yemen',[-1.05,-1.08],[1.05,-1.08],2.46,3.03)
   for(const m of [-.87,0,.87])for(let i=0;i<10;i++){const t=i*Math.PI/10,v=(i+1)*Math.PI/10,f=t=>[m-.38*Math.cos(t),2.0+.33*Math.sin(t)*(.9+.12*Math.abs(Math.sin(t*2.5)))],A=f(t),B=f(v);poly([[A[0],A[1],-1.03],[B[0],B[1],-1.03],[B[0],2.44,-1.03],[A[0],2.44,-1.03]],c)}
   for(let i=0;i<9;i++)lathe(-1.1+i*.27,-1.0,.93,[[.055,0],[.055,.13],[.045,.15],[0,.16]],[0xc98a2b,0x8a4b1a,0xe0b34a][i%3],9,K.metal);back('m_carved',-.95,.95,.5,.8,1.5,c);for(let i=0;i<10;i++)rod([-1.0+i*.22,2.4,-.5],[-1.0+i*.22,1.95-.1*(i%3),-.5],.012,[0xc9ced3,0xd9b04a][i%2],K.metal,4)}},
  21:{c:0x8a5a34,kind:K.walnut,fn(){back('flag_burundi',-.6,.6,.55,1.3,.8);box(.6,-.75,.925,.42,.36,.42,0x2b2d30,K.metal);lathe(.6,-.75,1.345,[[.1,0],[.14,.16],[.15,.18]],0x3a2a22,9)}},
  22:{fn(){back('m_ttlogo',-.62,.62,.55,1.2,1.06);for(const [s,c] of [[-1.35,0xe9a58f],[1.35,0x8fc9a4]]){box(s,.2,.03,.78,.36,1.6,c);poly([[s-.46,1.63,.0],[s,2.1,.0],[s+.46,1.63,.0]],c);poly([[s-.46,1.63,.4],[s,2.1,.4],[s+.46,1.63,.4]],c);for(const e of [-1,1])poly([[s,2.1,0],[s,2.1,.4],[s+e*.46,1.63,.4],[s+e*.46,1.63,0]],c);for(let j=0;j<3;j++){box(s,.0,.4+j*.42,.62,.05,.34,0xf6f3ec);p.goods(s-.24,-.05,s+.24,-.05,.42+j*.42,3,[0xd6304a,0x2f9a8f,0xe8872b],.12,.18)}block(s,.2,.8,.42)}}},
  23:{c:0x2f7a35,fn(){back('flag_suriname',-.6,.6,.55,1.3,.8)}},24:{c:0x17171a,fn(){back('m_malawi',-.7,.7,.55,.95,1.4,black)}},25:{c:0xcdb58e,fn(){back('m_akwaaba',-.85,.85,.55,1.3,.8,0xcdb58e)}}
 }
 islands.forEach(o=>{part('売店の島'+o.id,40);const c=mean(o.edge);for(const id in o.marks){const m=o.marks[id],t=yawTo(m,c);shop(+id,[m[0],m[1]],t,stall[id])}
  for(const [a,b] of o.walls.slice(0,2))p.stool(b[0]+.5,b[1]-.45,0x6b6f73,.42,.17)})

 part('奥の売店')
 for(const o of corners){
  const [A,B,C,D]=o.pts,s=Math.sign(C[0]-A[0]),dark=o.ids[0]===26?0x2b2c2f:0x4a4d51
  wall(...A,...B,.03,2.9,.12,0x5b5e62);wall(...C,...D,.03,2.9,.12,0x5b5e62);wall(...D,...A,.03,2.9,.12,0x5b5e62);wall(...o.mid[0],...o.mid[1],.03,2.6,.12,0xe6e4df);poly([A,B,C,D].map(([u,d])=>[u,.041,d]),0xa8a6a1,K.carpet)
  // 斜めの正面に沿う帳場。両端に出入りの幅を残す
  const m=[(B[0]+C[0])/2,(B[1]+C[1])/2],yaw=s>0?Math.atan2(C[1]-B[1],C[0]-B[0]):Math.atan2(B[1]-C[1],B[0]-C[0]);inner(...m,yaw,()=>{
   for(const [e,id] of [[-1,s>0?o.ids[0]:o.ids[1]],[1,s>0?o.ids[1]:o.ids[0]]]){
    const kenya=id===26,tonga=id===29,sol=id===28,c=kenya?black:tonga?0x9c1f2c:sol?0x6a4a35:0x2c6a99
    if(kenya){const f=arc(e*1.2,1.05,.95,.95,-2.7,-.44,8);for(let i=1;i<f.length;i++){const [a,b]=[f[i-1],f[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]);box((a[0]+b[0])/2,(a[1]+b[1])/2,.03,L+.1,.4,.92,black,K.paint,t);for(const [h,z] of [[.2,0xb3202c],[.27,0xf0ede6],[.34,0x1f8a41]])box((a[0]+b[0])/2,(a[1]+b[1])/2,h,L+.11,.415,.05,z,K.paint,t);block((a[0]+b[0])/2,(a[1]+b[1])/2,L+.1,.42,t);bowl((a[0]+b[0])/2,(a[1]+b[1])/2,.95,.11,0xd9c9a8)}}
    else{box(e*1.2,.35,.03,1.9,.5,.9,c,sol?K.walnut:K.paint);block(e*1.2,.35,1.9,.5);for(let i=0;i<7;i++)i%2?basket(e*1.2-.75+i*.25,.35,.93,.1,.14,0xb98a5a):sol||tonga?carving(e*1.2-.75+i*.25,.35,.93,.26,x.wood[i%3]):p.bottle(e*1.2-.75+i*.25,.35,.93,0x2f9ac0,.24)}
    box(e*1.2,.1,2.55,2.35,.1,.62,kenya?0xf0ede6:c);if(kenya){print('h_kenya',[e*1.2-1.1,.05],[e*1.2+1.1,.05],2.55,3.17);inner(e*1.2+e*1.05,-.3,0,()=>{box(0,0,.03,.8,.05,1.9,0xc9342c);print('m_kenyashop',[-.38,-.025],[.38,-.025],1.2,1.75);block(0,0,.8,.08)})}
    else if(id===27)print('m_mauritius',[e*1.2-1.1,.05],[e*1.2+1.1,.05],2.57,3.15,{crop:[0,.1,1,.62]});else print(sol?'flag_solomon':'flag_tonga',[e*1.2-.42,.05],[e*1.2+.42,.05],2.58,3.14)
   }})
  if(o.ids[0]===29){const u=o.mid[0][0]-s*.075,d=o.mid[1][1]+1.6;print('m_tongasea',s>0?[u,d+2.35]:[u,d],s>0?[u,d]:[u,d+2.35],.32,2.22)}
  const q=D[1]-.35;for(const y of [.9,1.35,1.8]){box((A[0]+D[0])/2,q+.1,y,Math.abs(A[0]-D[0])-.3,.3,.035,0xd8c3a0,K.walnut);for(let i=0;i<14;i++){const u=Math.min(A[0],D[0])+.3+i*(Math.abs(A[0]-D[0])-.6)/13;i%3?p.bottle(u,q+.1,y+.035,[0x6b3a1a,0xe9b93a,0x2f6fb0][i%3],.2):basket(u,q+.1,y+.035,.1,.15)}}block((A[0]+D[0])/2,q+.1,Math.abs(A[0]-D[0])-.3,.34)
 }
}
