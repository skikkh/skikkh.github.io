// P15 館内の壁、舞台、展示、店。位置は hall-p15-plan.js、柄と文字は hall-p15-art.js。
// 根拠の写真は調査/返却/実写対応.tsv。寸法は写真の比率からの推定を含む。
import {WIDTH,DEPTH,HEIGHT,ROOF,RECESS,doors,arc,ethnic,emblem,drum,scene,theatre,artWall,pool,screens,island,roomR,gold,stall,trainWall,craftWall,paperWall,cities,jewelry,boats,relations,corner} from './hall-p15-plan.js'
import {patch,regions} from './hall-p15-art.js'
import * as T from './lib/three.module.min.js'
const PI=Math.PI,WHITE=0xf1efe9,NAVY=0x20293a,RED=0xb01c26,WOOD=0xd8bb93,BLACK=0x1b1c1f,BAMBOO=0xbd8d50,CANE=0x8b5f35,STEEL=0xb6babd,GOLD=0xb98a1f,BRICK=0x8d3a2b
const rng=s=>()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/4294967296}
// 分割した印刷。UV範囲を一時的な名前で登録する。
function slice(name,key,u0,v0,u1,v1){regions[key]??=patch(name,u0,v0,u1,v1);return key}
export function build(k,mobile){
  const {box,tube,ball,rod,tile,brick,lathe,plane,plate,wall,skirt,partition,band,slab,group,local}=k
  const part=(p,a,b)=>p.slice(a,b)
  // 組立は近づいてから少しずつ行うので、区画ごとの手順として返す。
  return [shell,lobby,stageRoom,puppetStage,instruments,mannequins,screenWall,future,innovationRoom,rightRoute,backWall,cuisine,leftRoute,shop,ceiling,lanterns,flags]

  function shell(){
    k.floor()
    // 隣館との境と背面。上部は写真どおり暗い塗装。
    wall([[.08,0],[.08,17.7]],0,HEIGHT,WHITE);wall([[.08,0],[.08,DEPTH-.1]],HEIGHT,ROOF,0x24262a,{rows:2})
    wall([[WIDTH-.08,0],[WIDTH-.08,17]],0,HEIGHT,WHITE,{side:-1});wall([[WIDTH-.08,0],[WIDTH-.08,DEPTH-.1]],HEIGHT,ROOF,0x24262a,{side:-1,rows:2})
    wall([[0,DEPTH-.1],[WIDTH,DEPTH-.1]],0,ROOF,0x35373b,{rows:3})
    wall([[.05,.12],[3.56,.12]],0,ROOF,0xe6e3dc,{side:-1});wall([[8.63,.12],[WIDTH-.05,.12]],0,ROOF,0x181d2b,{side:-1})
    // 二つの扉の両脇の袖と、開口上の壁。
    for(const [u,s]of [[3.56,1],[8.63,-1]]){wall([[u,.02],[u,RECESS+.05]],0,ROOF,s>0?NAVY:0x1c2433,{side:s,rows:4});wall([[u-s*.0,RECESS+.05],[u+s*.1,RECESS+.05]],0,HEIGHT,0x5b6069,{side:-1,rows:1})}
    wall([[3.56,RECESS+.045],[8.63,RECESS+.045]],2.99,ROOF,0x3c4048,{side:-1,rows:2})
    box(6.095,1.5,-RECESS-.025,.24,2.98,.05,0x5b6069)
    // 外へ開いた扉。蝶番側の壁に沿わせ、上部に閉止器を付ける。
    for(const [a,b]of doors)for(const [u,s]of [[a,1],[b,-1]]){
      const x=u+s*.05;box(x,1.47,-RECESS+.6,.045,2.86,1.08,0x5d6b7c);box(x+s*.027,1.47,-RECESS+.6,.006,2.74,.98,0x4c5866)
      box(x+s*.035,2.68,-RECESS+.32,.05,.07,.32,0x9ea5ac);rod([x+s*.06,2.7,-RECESS+.36],[x+s*.09,2.8,-RECESS+.06],.009,0xaab0b5)
      tube(x+s*.055,1.08,-RECESS+1.02,.013,.42,0xd2d5d6);for(const y of [.91,1.25])rod([x+s*.02,y,-RECESS+1.02],[x+s*.055,y,-RECESS+1.02],.009,0xd2d5d6)
      for(const y of [.25,1.4,2.6])tube(x-s*.02,y,-RECESS+.03,.013,.13,0x8c949b)
    }
    // 入口上の空調の風幕と避難口の表示。
    for(const [a,b]of doors){box((a+b)/2,3.2,-RECESS-.2,b-a-.2,.27,.23,0xe6e5e0);for(let i=0;i<5;i++)box((a+b)/2,3.1+.035*i,-RECESS-.319,b-a-.34,.012,.008,0x8f8f8c)}
    box(4.8,3.0,-RECESS-.16,.42,.18,.035,0x16924f,{to:'glow',gain:1.05});plane(4.8,3,-RECESS-.181,.1,.12,0xf5fff5,{to:'glow',ry:PI})
    // 巾木
    for(const [p,side]of [[ethnic,1],[emblem,1],[trainWall,-1],[craftWall,-1],[cities,-1],[jewelry,-1],[boats,-1],[relations,-1]])wall(p,.012,.11,0x7b7c7c,{off:side*.132,side,rows:1})
  }
  function lobby(){
    partition(ethnic,0,HEIGHT,.24,0x122c55,WHITE);partition(emblem,0,HEIGHT,.3,WHITE)
    wall(ethnic,.72,3.46,0xffffff,{off:.127,to:'print',art:'groups'});wall(ethnic,.1,.73,0x123058,{off:.131,rows:1})
    archRow(ethnic,.139,[[.1,.42,1.05],[.32,.52,1.15],[.52,.6,1.1],[.75,.58,1.3],[.96,.66,1.45]],.1)
    wall(emblem,1.24,3.26,0xffffff,{off:.157,to:'print',art:'brand',from:.06,until:.9})
    archRow(emblem,.17,[[.04,.42,1.5],[.22,.36,1.3],[.4,.44,1.45],[.57,.5,1.8],[.72,.42,2.05],[.9,.5,1.35]],.1)
    // 隙間の上に下げたガラス。銅鼓の鳥と舞人を模した白い腐食の図柄。
    const g=[5.5,7.2];group(g[0],0,g[1],-.03,()=>{
      box(0,2.76,0,1.48,1.48,.012,0xdfeef0,{to:'glass'});for(const x of [-.74,.74])box(x,2.76,0,.022,1.5,.03,STEEL)
      const W={to:'solid',lit:false,gain:.86,both:true}
      ring(0,2.67,.02,.34,.29,0xd9dcdc,W);const spikes=[];for(let i=0;i<32;i++){const a=i*PI/16,r=i%2?.17:.31;spikes.push([r*Math.cos(a),r*Math.sin(a)])}plate(spikes,0,0,2.67,.024,0xe3e5e4,W)
      for(const r of [.47,.61])arcBar(0,2.67,.02,r,PI*1.03,PI*1.97,.052,0xd9dcdc,W)
      for(const [x,y]of [[-.61,2.67],[.61,2.67],[-.36,2.3],[.36,2.3]])tube(x,y,.02,.047,.006,0xd9dcdc,{rx:PI/2,...W})
      for(const s of [-1,1]){for(let j=0;j<6;j++)plate([[0,0],[.02,.34],[-.02,.34]],0,s*.17,2.86,.021,0xd9dcdc,{rz:-s*(.05+j*.13),...W});plate([[-.05,0],[.05,0],[.13,-.18],[-.13,-.18]],0,s*.17,2.9,.021,0xd9dcdc,W)}
    })
    bronzeDrum();book();greeting()
  }
  function ring(x,y,z,r,inner,c,o){const p=Array.from({length:40},(_,i)=>[r*Math.cos(i*PI/20),r*Math.sin(i*PI/20)]);plate(p,0,x,y,z,c,{...o,holes:inner?[Array.from({length:30},(_,i)=>[inner*Math.cos(i*PI/15),inner*Math.sin(i*PI/15)])]:[]})}
  function arcBar(x,y,z,r,a,b,w,c,o){const n=20,p=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;p.push([(r+w/2)*Math.cos(t),(r+w/2)*Math.sin(t)])}for(let i=n;i>=0;i--){const t=a+(b-a)*i/n;p.push([(r-w/2)*Math.cos(t),(r-w/2)*Math.sin(t)])}plate(p,0,x,y,z,c,o)}
  // 虹色の弧。壁の足元に重ねる切り文字板として前後差を付ける。
  function archRow(points,off,list,y0){
    const colors=[0xa08c1c,0xdcc624,0xcf222a,0x1f8149,0x7dcf63,0xa31b22]
    let L=0;for(let i=1;i<points.length;i++)L+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
    list.forEach(([s,r,tall],n)=>colors.forEach((c,j)=>{
      const R=r*(1-j/(colors.length+.6)),N=mobile?16:28,strip=[]
      for(let i=0;i<=N;i++){
        const x=-R*Math.cos(PI*i/N),at=s*L+x;if(at<.004||at>L-.004)continue
        strip.push([at,y0,Math.min(3.4,y0+r*(tall-1)+Math.sqrt(Math.max(0,R*R-x*x)))])
      }
      if(strip.length>1)skirt(points,off+.004*j+.0015*n,strip,c)
    }))
  }
  function bronzeDrum(){
    const {u,d}=drum,x=u,z=-d
    lathe([[0,0],[.74,0],[.74,.3],[.72,.32],[0,.32]],x,.012,z,0xb9b7b2);lathe([[0,0],[.55,0],[.55,.17],[.53,.19],[0,.19]],x,.33,z,0xc6c4be)
    const B=0x86744a
    lathe([[.33,0],[.338,.02],[.325,.07],[.285,.15],[.25,.215],[.24,.25],[.243,.3],[.27,.335],[.33,.365],[.362,.42],[.368,.465],[.37,.49],[.378,.5],[.38,.515],[.37,.525],[0,.527]],x,.52,z,B,{seg:mobile?30:48})
    // 鼓面の同心円、太陽、舞人と鳥の輪を浅い凸で作る。
    const y=1.05;for(const r of [.35,.315,.29,.235,.18,.135,.09])lathe([[r-.004,0],[r-.002,.005],[r+.002,.005],[r+.004,0]],x,y,z,0xa8945c,{seg:36})
    const sun=[];for(let i=0;i<28;i++){const a=i*PI/14,r=i%2?.03:.082;sun.push([r*Math.cos(a),r*Math.sin(a)])}plate(sun,.006,x,y,z,0xc4b074,{rx:-PI/2})
    for(let i=0;i<36;i++){const a=i*PI/18;box(x+.262*Math.cos(a),y+.002,z+.262*Math.sin(a),.03,.005,.016,0xa08b54,{ry:-a+.4});box(x+.158*Math.cos(a),y+.002,z+.158*Math.sin(a),.012,.005,.024,0xa08b54,{ry:-a})}
    for(let j=0;j<5;j++)lathe([[.0,0],[.004,.004],[0,.008]].map(([a,b])=>[[.364,.335,.247,.262,.31][j]+a,b]),x,.52+[.45,.37,.27,.19,.1][j],z,0xa8945c,{seg:36})
    for(let i=0;i<40;i++){const a=i*PI/20;box(x+.366*Math.cos(a),.52+.41,z+.366*Math.sin(a),.03,.026,.006,0x9a8650,{ry:PI/2-a})}
    for(const s of [-1,1])for(const q of [-.07,.07])rod([x+s*.345,.89,z+q],[x+s*.25,.79,z+q],.016,0x7b6a42)
    group(u-.18,.54,d-.42,-.32,()=>{plane(0,.17,.01,.21,.3,0xf5f3ea,{rx:-.16});for(let i=0;i<9;i++)box(0,.26-.02*i,.034-.003*i,.15*(i%4===3?.6:1),.004,.001,0x88898b,{rx:-.16});box(0,.335,-.004,.05,.03,.012,0x4e87bf)})
  }
  function book(){
    // 芳名帳を開いた黒い譜面台
    group(4.35,0,5.28,.5,()=>{stand(0,0,1.02);local(0,1.08,0,-1.02,0,0,()=>{box(0,0,0,.52,.34,.012,0x17181a);for(const s of [-1,1]){box(s*.115,.012,.022,.22,.29,.024,0xf4efe2,{ry:s*.1});for(let i=0;i<9;i++)box(s*.115,.11-.025*i,.037,.17,.004,.001,0x8d8a84,{ry:s*.1})}})})
  }
  function stand(x,z,h,r=.3,c=BLACK){
    rod([x,.2,z],[x,h,z],.011,c);for(let i=0;i<3;i++){const a=i*PI*2/3+.4;rod([x,.24,z],[x+r*Math.cos(a),.02,z+r*Math.sin(a)],.01,c);rod([x,.42,z],[x+r*.55*Math.cos(a),.13,z+r*.55*Math.sin(a)],.006,c)}
  }
  function mic(x,z,h,dx,dz,len=.55){stand(x,z,h);rod([x-dx*.12,h-.05,z-dz*.12],[x+dx*len,h+.17,z+dz*len],.007,BLACK);rod([x+dx*len,h+.17,z+dz*len],[x+dx*(len+.16),h+.13,z+dz*(len+.16)],.015,0x222326);ball(x+dx*(len+.18),h+.125,z+dz*(len+.18),.026,.026,.026,0x44474b,{seg:8})}
  function rope(x,z){lathe([[0,0],[.17,0],[.165,.02],[.03,.045],[.022,.06],[.022,.86],[.034,.88],[.034,.93],[.015,.96],[0,.96]],x,.012,z,0xc9a74d,{seg:14})}
  function chain(a,b,sag,c,r=.014){let p=a;for(let i=1;i<=9;i++){const t=i/9,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];rod(p,q,r,c,{seg:5});p=q}}
  function greeting(){
    // 右の入口脇。多言語の挨拶、三段の風景画面、吊り下げた肖像画面、曲線の白い受付台。
    const w=[[WIDTH-.1,1.15],[WIDTH-.1,5.25]]
    wall(w,.05,3.5,0xffffff,{to:'print',art:'greeting',off:-.012,side:-1,gain:1.1})
    for(let i=0;i<3;i++)monitor(WIDTH-.16,2.72-.66*i,4.88,-PI/2,1,.6,slice('view','view'+i,0,i/3,1,(i+1)/3-.012))
    group(WIDTH-.15,1.48,4.0,-PI/2,()=>{box(0,0,0,.52,.5,.05,0x2c2620);plane(0,0,.028,.45,.43,0xffffff,{to:'print',art:'plaque'})})
    const at=[[9.05,2.3,.42],[9.55,2.75,.5],[9.4,1.8,.38],[10.02,2.25,.5],[10.55,2.85,.42],[10.6,2.2,.55],[11.2,2.6,.46],[11.35,1.98,.42],[10.05,1.62,.44],[10.75,1.55,.4],[11.7,1.6,.36],[11.75,2.95,.4],[9.1,1.35,.36],[9.75,3.12,.4],[11.25,1.25,.4],[10.35,1.12,.38]]
    at.forEach(([u,y,s],i)=>{const d=.42+.28*(i%3),wide=i%5===4,a=wide?s*1.45:s*.78,b=wide?s*.9:s;box(u,y,-d,a+.05,b+.05,.045,0x08090b);plane(u,y,-d-.026,a,b,0xffffff,{ry:PI,to:'glow',art:slice('faces','face'+i,(i%8)/8+.004,i<8?.004:.504,(i%8+1)/8-.004,i<8?.496:.996),gain:.98});rod([u,y+b/2,-d],[u,ROOF-1.6,-d],.004,0x24262a,{seg:4})})
    group(10.55,0,3.95,.5,()=>{
      const top=[];for(let i=0;i<=18;i++){const t=i/18;top.push([-1.12+2.24*t,-.26+.12*Math.sin(t*PI*2)])}for(let i=18;i>=0;i--){const t=i/18;top.push([-1.12+2.24*t,.26+.05*Math.sin(t*PI*2+.6)])}
      plate(top,.06,0,.93,0,0xf0ede5,{rx:-PI/2});const body=top.map(([x,y])=>[x*.93,y*.8]);plate(body,.9,0,.02,0,0xdedbd3,{rx:-PI/2})
      group(-.55,.99,0,0,()=>{plane(0,.17,.02,.3,.22,0xffffff,{to:'print',art:'schedule',rx:-.12});box(0,.17,-.0,.32,.24,.008,0xdceaea,{to:'glass'});box(0,.01,0,.34,.018,.16,0xdceaea)})
      box(.18,1.015,.02,.24,.05,.18,0xa3202b);box(.18,1.043,.02,.15,.004,.1,0xefe6d2);box(.52,1.0,-.03,.3,.02,.22,0xf7f5ee);box(-.12,1.0,-.05,.26,.02,.19,0xf7f5ee,{ry:.15})
      for(let i=0;i<9;i++)rod([.72+.028*i,1.02,-.13+.006*i],[.7+.026*i,1.05,.08-.014*i],.012,BAMBOO)
      box(-.92,1.12,-.06,.16,.23,.02,0xe9efe7,{ry:.2});vase(.98,.99,-.02,.2,[0xe06b20,0xf2b63a,0xc9302a],3)
    })
    // 生花と、鐘の形の小さな卓上品
    plane(8.72,1.2,-RECESS-1.0,.01,.01,WHITE)
  }
  function vase(x,y,z,s,colors,seed,pot=0x2f6b4a){
    lathe([[0,0],[s*.3,0],[s*.42,s*.3],[s*.36,s*.62],[s*.3,s*.7],[0,s*.7]],x,y,z,pot,{seg:12});const r=rng(seed)
    for(let i=0;i<(mobile?12:22);i++){const a=r()*6.28,h=s*(.85+.8*r()),q=s*(.15+.55*r()),px=x+q*Math.cos(a),pz=z+q*Math.sin(a);rod([x,y+s*.6,z],[px,y+h,pz],s*.02,0x4f7a35,{seg:4});ball(px,y+h,pz,s*.13,s*.09,s*.13,colors[i%colors.length],{seg:7});if(i%3===0)ball(px*.6+x*.4,y+h*.8,pz*.6+z*.4,s*.17,s*.03,s*.08,0x3c7a3a,{seg:6,ry:a})}
  }
  function monitor(u,y,d,yaw,w,h,art,o={}){
    group(u,y,d,yaw,()=>{box(0,0,0,w+.05,h+.05,.055,0x0b0c0e,{lit:true});plane(0,0,.029,w,h,0xffffff,{to:'glow',art,gain:o.gain??.98})})
  }
  function stageRoom(){
    partition(artWall,0,HEIGHT,.16,WHITE);wall(scene,0,HEIGHT,WHITE,{off:.0,rows:6});wall(scene,0,HEIGHT,0x8b8c8d,{off:-.16,side:-1,rows:2})
    // 街並みの壁画は画面を挟んで左右に分かれる。
    wall(scene,1.36,3.42,0xffffff,{off:.006,to:'print',art:slice('street','streetL',0,0,.42,1),from:.01,until:.42});wall(scene,1.36,3.42,0xffffff,{off:.006,to:'print',art:slice('street','streetR',.45,0,1,1),from:.72,until:.995})
    // 薄木の腰壁は少しずつ段を付ける。
    for(let i=0;i<3;i++)wall(scene,.2+.385*i,.58+.385*i,[0xd9c2a4,0xe0cbb0,0xd5bd9d][i],{off:.03+.018*(i%2),from:.02,until:.41,rows:1});band(part(scene,1,12),0,.06,1.362,0xe7d6bd)
    // 左の壁の画家の紹介と額絵、蓋付きの展示台。
    const a=[[2.93,9.2],[3.08,8.15],[3.72,7.55]].map(q=>q).reverse()
    wall([[3.62,7.62],[3.05,8.2],[2.915,9.15],[2.95,10.35]],.95,3.38,0xffffff,{off:-.095,side:-1,to:'print',art:'painter'})
    for(const [u,d,yaw]of [[3.045,9.62,PI/2-.03],[3.13,8.62,PI/2-.14]])group(u,1.92,d,-yaw+PI,()=>frame(.62,.86,'canvasArt'))
    group(3.42,0,9.4,PI/2*-1+PI,()=>{box(0,.42,0,.58,.84,.52,BLACK);box(0,.875,0,.62,.07,.56,0x25262a);box(0,1.06,0,.54,.3,.48,0xd9e8e8,{to:'glass'});for(const x of [-.27,.27])for(const z of [-.24,.24])box(x,1.06,z,.02,.32,.02,BLACK);box(0,1.235,0,.62,.05,.56,BLACK);plate([[-.2,0],[.2,0],[0,.19]],.12,0,1.26,-.05,0xb9986f);box(0,.92,0,.36,.02,.28,0x2f6a55);tube(0,1.0,0,.06,.13,0x3c8f7f,{top:.7});box(.0,.78,.3,.2,.1,.006,0xf1eee6)})
    // 舞台の右の仕切り。縦の開口と青竹、内側の灯り。
    const s=screens
    const posts=[[6.95,7.32],[7.86,8.1],[8.62,8.92],[9.46,9.72],[10.26,10.55],[11.08,11.55]]
    for(const [p,q]of posts)partition([[s[0][0],p],[s[0][0],q]],0,HEIGHT,.3,WHITE)
    partition([[s[0][0],6.95],[s[0][0],11.55]],0,.78,.3,WHITE);partition([[s[0][0],6.95],[s[0][0],11.55]],2.98,HEIGHT,.3,WHITE)
    for(let i=0;i<posts.length-1;i++){const m=(posts[i][1]+posts[i+1][0])/2,l=posts[i+1][0]-posts[i][1];box(s[0][0],2.965,-m,.05,.014,l-.03,0xffd7a0,{to:'glow',gain:1.25});box(s[0][0],.79,-m,.3,.018,l,0xe9d9bd)}
    const r=rng(4);for(let i=0;i<(mobile?9:14);i++){const d=7.35+4*(i+.4*r())/14,x=s[0][0]+(i%2?.19:-.19);if(i%3===2)continue;bambooPole(x,d,.047+.012*r(),3.4,(r()-.5)*.1)}
    // 演目の案内と音響卓
    group(9.44,0,11.98,-.35,()=>{for(const x of [-.17,.17])for(const z of [-.18,.18])rod([x,.05,z],[x,1.15,z],.01,STEEL);for(const y of [.12,.42,.72,1.02])box(0,y,0,.37,.018,.4,0x8f9599);box(0,.27,0,.33,.22,.34,0x1f2226);box(0,.57,0,.33,.22,.34,0x22262b);for(let i=0;i<12;i++)box(-.13+.024*i,.57,.172,.012,.03,.004,i%4===0?0x57c5e8:0x7c868d,{to:i%4===0?'glow':'solid'});box(0,1.06,.03,.33,.05,.3,0x2a2e33,{rx:.16});for(let i=0;i<18;i++)box(-.14+.017*i,1.092,.04+.02*(i%5),.009,.012,.018,0xc2c7ca);box(0,1.24,-.12,.34,.23,.012,0x15171a,{rx:-.2});plane(0,1.24,-.11,.31,.19,0x3e7da0,{rx:-.2,to:'glow',gain:.7})})
  }
  function frame(w,h,art){
    // 金の彫り額。角と辺に連続する起伏を付ける。
    box(0,0,-.01,w,h,.03,0x8a6630);plane(0,0,.012,w*.8,h*.84,0xffffff,{to:'print',art});box(0,0,.004,w*.88,h*.9,.012,0xe9e1cd)
    for(const s of [-1,1]){box(s*w*.47,0,.03,w*.09,h,.06,0xb9862f);box(0,s*h*.475,.03,w,h*.07,.06,0xb9862f);const n=mobile?6:11;for(let i=0;i<=n;i++){ball(s*w*.47,(i/n-.5)*h*.94,.062,w*.035,h/n*.32,.016,0xd9a94c,{seg:6});ball((i/n-.5)*w*.94,s*h*.475,.062,w/n*.32,h*.025,.016,0xd9a94c,{seg:6})}}
  }
  function bambooPole(u,d,r,h,lean){const n=8;for(let i=0;i<n;i++){const y=h*i/n,y2=h*(i+1)/n,a=u+lean*y/h,b=u+lean*y2/h;rod([a,y,-d],[b,y2-.01,-d],r,i%2?0x24734c:0x2b8156,{seg:9});tube(b,y2-.006,-d,r*1.12,.02,0x7fae6e,{seg:9})}}
  function roofTiles(w,l,rise,c0,c1){
    // 手前へ下がる丸瓦の屋根。段ごとに半枚ずらす。
    const pitch=.115,rows=Math.max(3,Math.round(Math.hypot(l,rise)/(mobile?.125:.098))),r=rng(rows*31+w*10|0),a=Math.atan2(rise,l)
    box(0,rise/2-.02,l/2,w,.03,Math.hypot(l,rise),0x3a2320,{rx:a})
    for(let j=0;j<rows;j++){const t=(j+.6)/rows,n=Math.floor(w/pitch);for(let i=0;i<n;i++){const x=(i+.5+(j%2?.0:.5)-n/2)*pitch;if(Math.abs(x)>w/2-.03)continue;const v=r();tile(x,rise*(1-t)+.012,l*t+.02,pitch*.54,.028,pitch*.66,v>.72?c1:v>.4?c0:0xa03c42,{rx:a})}}
  }
  function curls(s,x,y,z,ry=0,c=0x5f6b70){local(x,y,z,0,ry,0,()=>{
    const swirl=(cx,cy,r0,turn,from,w)=>{let p=null;const N=mobile?9:14;for(let i=0;i<=N;i++){const t=i/N,a=from+turn*t,r=r0*(1-.78*t),q=[cx+r*Math.cos(a),cy+r*Math.sin(a),0];if(p)rod(p,q,w*(1-.5*t),c,{seg:6});p=q}}
    swirl(-.03,.13,.13,-5.2,-1.2,.026);swirl(.13,.07,.075,4.6,PI+.6,.02);swirl(-.16,.03,.06,-4.2,.2,.017);ball(0,.0,0,.17,.028,.03,c,{seg:8})
  },s)}
  function puppetStage(){
    group(pool.u,0,pool.d,pool.yaw,()=>{
      // 煉瓦を一つずつ積む楕円の水槽。
      const A=pool.a,B=pool.b,H=.92,rows=12,seg=mobile?44:58,r=rng(77),P=(t,k2=1)=>[A*k2*Math.sin(t),B*k2*Math.cos(t)]
      const ringWall=(k2,y0,y1,c)=>{const p=Array.from({length:49},(_,i)=>{const [x,z]=P(i*PI/24,k2);return [x,z]});for(let i=0;i<48;i++){const [a,b]=p[i],[u,v]=p[i+1];const l=Math.hypot(u-a,v-b);box((a+u)/2,(y0+y1)/2,(b+v)/2,l*1.03,y1-y0,.02,c,{ry:-Math.atan2(v-b,u-a)})}}
      ringWall(.975,0,H-.03,0xb7aaa0);ringWall(.865,.5,H-.02,0x2d4a42)
      for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const t=(i+(j%2)*.5)*2*PI/seg,[x,z]=P(t),[x2,z2]=P(t+2*PI/seg),v=r();brick((x+x2)/2,.04+j*.0735,(z+z2)/2,Math.hypot(x2-x,z2-z)-.012,.063,.05,v>.88?0x3d2b2c:v>.55?0x983f2e:v>.25?0x8b3527:0x7d2f25,{ry:-Math.atan2(z2-z,x2-x)})}
      const cap=mobile?64:92;for(let i=0;i<cap;i++){const t=(i+.5)*2*PI/cap,[x,z]=P(t,.935),[x2,z2]=P(t+.01,.935);box(x,H,z,2*PI*A*.9/cap-.01,.05,.24,r()>.5?0x98432f:0x87372a,{ry:-Math.atan2(z2-z,x2-x)})}
      const w=[];for(let i=0;i<48;i++){const [x,z]=P(i*PI/24,.875);w.push([x,-z])}plate(w,0,0,.775,0,0xffffff,{rx:-PI/2,to:'water',lit:false})
      // 舞台小屋。柱、簾、刺繍の幕、三段の瓦屋根、左右の小屋根。
      const z=-.52,M=0x4c2a2c
      box(0,1.0,z-.55,3.0,1.6,.05,0x241a20);for(const x of [-1.02,1.02])box(x,1.3,z+.02,.13,1.25,.13,M);for(const x of [-1.5,1.5])box(x,1.18,z-.12,.1,1.0,.1,M)
      const slat=mobile?26:44;for(let i=0;i<slat;i++)box(0,.8+i*1.02/slat,z,1.94,1.02/slat*.68,.012,i%2?0x3a2730:0x46303a);for(let i=0;i<9;i++)rod([-.9+.225*i,.79,z+.012],[-.9+.225*i,1.82,z+.012],.0035,0x9a7e86,{seg:4});for(const x of [-.03,.48])box(x,1.3,z+.014,.012,1.02,.01,0x140f13)
      for(const s of [-1,1])for(let i=0;i<slat;i++)box(s*1.27,.8+i*.86/slat,z-.1,.42,.86/slat*.68,.012,i%2?0x34232b:0x402b34)
      plane(0,1.79,z+.12,2.2,.52,0xffffff,{to:'print',art:'valance',gain:1.1});box(0,2.06,z+.1,2.3,.06,.06,0xe3b52b)
      // 屋根は実写の見え方に合わせて低く押さえ、背後の壁画を見せる。
      local(0,.615,0,0,0,0,()=>{
      local(0,2.05,z-.36,0,0,0,()=>{roofTiles(2.75,.78,.5,0xb4454d,0x5b2c30)})
      local(0,2.05,z-.4,0,PI,0,()=>{roofTiles(2.75,.45,.5,0x6b3b34,0x3f2725)})
      for(const s of [-1,1]){rod([s*1.38,2.06,z+.42],[s*.98,2.58,z-.36],.035,0x9aa0a4);plate([[-.72,0],[.42,0],[0,.5]],.03,s*1.3,2.06,z-.38,0x6a3b35,{ry:s*PI/2})}
      box(0,2.56,z-.38,2.0,.09,.12,0x6f777c);box(0,2.66,z-.4,1.7,.2,.36,0x3b2623)
      local(0,2.76,z-.42,0,0,0,()=>roofTiles(1.95,.5,.33,0xb4454d,0x5b2c30));local(0,2.76,z-.46,0,PI,0,()=>roofTiles(1.95,.3,.33,0x6b3b34,0x3f2725));for(const s of [-1,1])rod([s*.98,2.77,z+.06],[s*.72,3.1,z-.42],.028,0x9aa0a4);box(0,3.12,z-.44,1.5,.08,.1,0x6f777c)
      for(const s of [-1,1]){local(s*1.42,1.72,z-.26,0,0,0,()=>roofTiles(.98,.62,.26,0xb4454d,0x5b2c30));box(s*1.42,2.0,z-.28,.8,.06,.08,0x6f777c);rod([s*1.9,1.73,z+.34],[s*1.76,1.99,z-.26],.024,0x9aa0a4);curls(.9,s*1.95,1.78,z+.3,s>0?0:PI);curls(1.15,s*1.42,2.14,z+.38,s>0?0:PI);curls(1,s*.78,3.18,z-.42,s>0?0:PI);curls(.95,s*1.02,2.86,z+.04,s>0?0:PI)}
      },[1,.7,1])
      // 低い手すり
      for(const s of [-1,1]){const a=[s*1.02,z+.1],b=[s*1.42,z+.98];for(const y of [.98,1.1])rod([a[0],y,a[1]],[b[0],y,b[1]],.019,M,{seg:5});for(let i=0;i<5;i++){const t=i/4;rod([a[0]+(b[0]-a[0])*t,.93,a[1]+(b[1]-a[1])*t],[a[0]+(b[0]-a[0])*t,i%4?1.1:1.19,a[1]+(b[1]-a[1])*t],i%4?.013:.03,M,{seg:5})}}
      // 両脇の冠の女性の木彫。縁の上に立つ。
      guardian(-1.5,.94,z+.35,.92,.25);guardian(1.52,.94,z+.62,1.05,-.2)
      // 水面の舞姫と釣り人の舟。公演の間だけ簾の奥から出る（hall-p15.js が動かす）。
      k.apart('actors',()=>{dancer(.32,.77,.12);fisher(-.62,.77,.38)})
    })
    // 水槽の前に立つ胴着の人形
    group(6.55,0,9.38,.3,()=>teu())
    group(8.18,0,9.42,-.22,()=>{stand(0,0,.62,.17,STEEL);plane(0,.72,.02,.36,.25,0xffffff,{to:'print',art:'request',rx:-.1})})
    rope(6.05,-8.95);rope(4.95,-9.1);rope(4.15,-9.75);chain([6.05,.88,-8.95],[4.95,.88,-9.1],.2,0xa91d24);chain([4.95,.88,-9.1],[4.15,.88,-9.75],.16,0xa91d24)
  }
  function head(y,r,skin=0xf3e4d6,hair=0x201a1c,crown=0){
    ball(0,y,0,r*.82,r*1.06,r*.86,skin,{seg:14});ball(0,y+r*.26,-r*.14,r*.9,r*.95,r*.88,hair,{seg:12});ball(0,y-r*.02,r*.82,r*.12,r*.2,r*.16,skin,{seg:6})
    for(const s of [-1,1]){ball(s*r*.33,y+r*.13,r*.745,r*.15,r*.075,r*.05,0xffffff,{seg:7});ball(s*r*.33,y+r*.13,r*.785,r*.07,r*.075,r*.035,0x141012,{seg:6});ball(s*r*.33,y+r*.33,r*.73,r*.18,r*.028,r*.04,0x2a1c1c,{seg:6});ball(s*r*.8,y,0,r*.12,r*.26,r*.16,skin,{seg:6})}
    ball(0,y-r*.43,r*.7,r*.21,r*.065,r*.07,0xc23530,{seg:7})
    if(crown){lathe([[r*.86,0],[r*.98,.0],[r*1.08,r*.55],[r*.96,r*.6],[r*.8,r*.62],[0,r*.62]],0,y+r*.58,0,0xd9a22c,{seg:14});for(let i=0;i<7;i++){const a=(i-3)*.42;ball(r*1.02*Math.sin(a),y+r*1.05,r*1.02*Math.cos(a),r*.13,r*.2,r*.07,i%2?0xc23530:0x2f8f69,{seg:6})}}
  }
  function guardian(x,y,z,s,yaw){local(x,y,z,0,yaw,0,()=>{
    lathe([[0,0],[.12,0],[.125,.06],[.1,.12],[.105,.3],[.13,.42],[.125,.52],[.07,.58],[.045,.62],[0,.62]],0,0,0,0x23774f,{seg:14});lathe([[.126,0],[.134,.02],[.128,.09],[.118,.1]],0,.4,0,0xe0b131,{seg:14});lathe([[.104,0],[.12,.02],[.112,.075]],0,.255,0,0xc0322f,{seg:14})
    for(const q of [-1,1]){ball(q*.035,.17,.105,.034,.12,.02,0xcf3a35,{seg:8});ball(q*.115,.46,.03,.045,.09,.06,0xe0b131,{seg:8,rz:q*.4});ball(q*.065,.37,.1,.06,.03,.035,0xd44b60,{seg:7})}
    for(let i=0;i<5;i++)ball((i-2)*.045,.505,.105-.012*Math.abs(i-2),.024,.02,.014,i%2?0x2f8f69:0xc0322f,{seg:6});head(.735,.105,0xf4ead9,0x1f1719,1)},s)}
  function dancer(x,y,z){local(x,y,z,0,-.15,0,()=>{
    lathe([[0,0],[.15,.01],[.11,.1],[.082,.26],[.09,.36],[.05,.41],[0,.42]],0,-.04,0,0x2f9b57,{seg:14});for(let i=0;i<6;i++)ball(.07*Math.sin(i*1.3),.03+i*.05,.09,.05,.012,.02,0xd8c65a,{seg:6,rz:.5});lathe([[.09,0],[.105,.02],[.07,.06]],0,.32,0,0xc8453a,{seg:12})
    head(.46,.062,0xeef0e2,0x18221f,1);for(const s of [-1,1]){rod([s*.08,.33,.02],[s*.25,.27,.05],.018,0x2f9b57);rod([s*.25,.27,.05],[s*.31,.31,.07],.014,0xeef0e2);const n=11,p=[[0,0]];for(let i=0;i<=n;i++){const a=PI*.08+PI*.84*i/n;p.push([.235*Math.cos(a),.235*Math.sin(a)])}plate(p,.004,s*.31,.29,.075,0x62c66f,{rz:-s*.25});for(let i=0;i<=n;i++){const a=PI*.08+PI*.84*i/n;local(s*.31,.29,.082,0,0,-s*.25,()=>rod([0,0,0],[.232*Math.cos(a),.232*Math.sin(a),0],.0035,0xd8efc6,{seg:4}))}}},1.12)}
  function fisher(x,y,z){local(x,y,z,0,.5,0,()=>{
    plate([[-.36,0],[-.27,-.05],[.27,-.05],[.38,.02],[.27,.045],[-.27,.045]],.17,0,.03,-.085,0x4a3a2c);tube(-.16,.13,0,.095,.27,0x6d5b34,{rz:PI/2,seg:12});for(let i=0;i<6;i++)lathe([[.093,0],[.099,.004],[.093,.01]],-.28+.047*i,.13,0,0x9a8a4c,{rz:PI/2,seg:10})
    lathe([[0,0],[.08,0],[.09,.08],[.07,.17],[.03,.2],[0,.2]],.09,.05,0,0x3b3038,{seg:12});local(.09,0,0,0,PI/2,0,()=>{head(.31,.056,0xdfe7dc,0x1b1d22);ball(0,.383,-.01,.026,.02,.026,0x1b1d22,{seg:7});ball(0,.262,.05,.016,.035,.01,0x1b1d22,{seg:6});for(const s of [-1,1])rod([s*.07,.2,.0],[s*.04,.13,.12],.02,0x3b3038)});rod([.2,.14,0],[.62,.2,.06],.006,0xb2a65e,{seg:5});rod([.62,.2,.06],[.68,.02,.08],.0015,0xe4e8e0,{seg:3})},1.02)}
  function teu(){
    // 赤い胴着の案内役の人形（高さ約1m）
    box(0,.05,0,.27,.1,.23,BLACK);for(const s of [-1,1]){lathe([[0,0],[.045,0],[.055,.1],[.05,.24],[.07,.33],[0,.34]],s*.065,.1,0,0xf1e7d8,{seg:12});rod([s*.15,.66,0],[s*.2,.47,.05],.036,0xf1e7d8,{seg:9});ball(s*.205,.43,.06,.038,.05,.038,0xf1e7d8,{seg:9});tube(s*.2,.485,.047,.044,.03,0xd9a22c,{seg:10})}
    lathe([[0,0],[.13,0],[.15,.1],[.14,.24],[.12,.33],[.05,.37],[0,.37]],0,.37,0,0xf1e7d8,{seg:16});for(const s of [-1,1]){ball(s*.095,.58,.012,.085,.16,.125,0xa9222a,{seg:12});ball(s*.045,.56,.115,.012,.14,.02,0xd9a22c,{seg:6})}box(0,.39,.105,.13,.17,.03,0xe0a92e);lathe([[.138,0],[.15,.02],[.142,.05]],0,.4,0,0xb98320,{seg:14});tube(0,.6,.15,.036,.012,0xc9a45a,{rx:PI/2})
    head(.87,.12,0xf5eee2,0xf5eee2);ball(0,.955,-.02,.102,.075,.1,0x2a2526,{seg:12});for(const s of [-1,1])for(let i=0;i<5;i++)ball(s*(.05+.014*i),1.0+.012*i-.004*i*i,.0,.016,.014,.014,0x2a2526,{seg:6})
  }
  function instruments(){
    // 画面前の低い木の台。前縁は写真と同じ緩い弧。
    const front=[];for(let i=0;i<=22;i++){const t=i/22;front.push([4.05+2.55*t,11.55-.42*Math.sin(PI*t)+.1*t])}front.push([6.25,13.05],[5.2,12.95],[4.45,12.55])
    plate(front,.27,0,.012,0,0xd3b48b,{rx:-PI/2});const y=.285
    trung(4.3,10.55,-.5);klong(5.35,10.92,.12);danBau(5.02,12.12,y,.06);zither(5.28,11.72,y,.12)
    drums(6.0,12.3,y,-.12);group(5.45,y,12.42,0,()=>{for(let i=0;i<4;i++){const a=i*PI/2+.6;rod([.12*Math.cos(a),0,.12*Math.sin(a)],[.09*Math.cos(a),.44,.09*Math.sin(a)],.01,STEEL)}tube(0,.45,0,.15,.03,0x3d4247)})
    lute(4.12,.32,11.86,.2,1);lute(4.4,.3,12.16,.15,0);pipa(5.92,0,10.62,-.35);lute(6.42,y,12.36,-.3,0)
    group(5.72,y,12.52,0,()=>{stand(0,0,.98,.25,STEEL);lathe([[0,.02],[.05,.018],[.2,0],[.2,.004],[0,.026]],0,.98,0,0xcaa54a,{seg:18})})
    mic(4.62,-10.32,1.0,-.5,.5);mic(5.75,-10.3,.86,-.3,-.7,.35);mic(6.05,-10.55,.7,-.6,-.5,.4)
    // 蓮の葉の敷物
    const leaf=[];for(let i=0;i<30;i++){const a=i*PI/15,r=.24+.035*Math.sin(i*2.7)+.02*Math.cos(i*4.1);leaf.push([r*Math.cos(a),r*Math.sin(a)])}local(4.72,y+.03,-11.72,-PI/2+.2,0,0,()=>{plate(leaf,.012,0,0,0,0x47b32a);for(let i=0;i<11;i++){const a=i*PI*2/11;rod([0,0,.016],[.2*Math.cos(a),.2*Math.sin(a),.016],.005,0x9bdc57,{seg:4})}})
    plane(5.35,1.0,-10.86,.44,.3,0xffffff,{to:'print',art:'notes',rx:-1.2})
  }
  function trung(u,d,yaw){group(u,0,d,yaw,()=>{
    // 竹筒を吊る弓形の枠と、下ほど長い竹琴
    for(const s of [-1,1]){let p=[s*.42,.05,.16];for(let i=1;i<=8;i++){const t=i/8,q=[s*(.42-.1*t),.05+1.32*t,.16-.52*t*t];rod(p,q,.02,CANE);p=q}rod([s*.4,.05,.16],[s*.44,.04,-.46],.018,CANE);rod([s*.42,.05,-.42],[s*.34,1.02,-.24],.016,CANE)}
    rod([-.42,.06,.16],[.42,.06,.16],.018,CANE);rod([-.33,1.37,-.36],[.33,1.37,-.36],.018,CANE);const n=16;for(let i=0;i<n;i++){const t=i/(n-1),y=.3+1.0*t,z=.13-.48*t*t,l=.98-.55*t;rod([-l/2-.03,y+.03,z+.05],[l/2-.03,y-.02,z+.05],.0225-.006*t,i%3?BAMBOO:0xcaa063,{seg:mobile?6:9});tube(l/2-.03,y-.02,z+.05,.019-.005*t,.006,0x3d2716,{rz:PI/2,seg:8});if(i)for(const s of [-1,1])rod([s*l*.28,y,z+.05],[s*l*.28,y-1/(n-1),z+.05],.003,0xb5392f,{seg:3})}})}
  function klong(u,d,yaw){group(u,0,d,yaw,()=>{
    tube(0,.42,0,.045,.8,CANE);for(const [a,b]of [[-.33,.2],[.33,.2],[0,-.36]])rod([0,.3,0],[a,.02,b],.024,CANE);let p=null;for(let i=0;i<=8;i++){const t=i/8*2-1,q=[t*.5,.8-.13*(1-t*t),.0];if(p)rod(p,q,.018,CANE);p=q}
    const n=16;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.071,l=i<7?.92-.066*i:.88-.055*(i-7)+.0,r=.031;rod([x,.86,.3],[x*.93,.93,.3-l],r,i%4===1?0xc89a5b:BAMBOO,{seg:mobile?8:12});tube(x,.859,.302,r*.8,.008,0x2c1b10,{rx:PI/2,seg:10});for(const z of [.12,-.18])tube(x,.887-.0,z,r*1.06,.008,0xa5392c,{rx:PI/2-.08,seg:8})}})}
  function danBau(u,d,y,yaw){group(u,y,d,yaw,()=>{rod([-.52,.66,0],[.52,.67,0],.052,0xd29a3e,{seg:12});for(const x of [-.5,-.24,.02,.28,.5])tube(x,.665,0,.056,.014,0xb27c2c,{rz:PI/2,seg:12});for(const s of [-1,1])for(const z of [-.14,.14])rod([s*.36,.64,z*.3],[s*.42,0,z],.016,0xc99442);box(-.05,.722,0,.3,.012,.05,0x5b3a20);rod([.44,.72,0],[.47,.98,.01],.006,0x33221a,{seg:5});rod([.47,.98,.01],[.41,1.05,.01],.005,0x33221a,{seg:5});ball(.45,.77,0,.045,.03,.03,0xd9a54b,{seg:8});rod([.45,.78,0],[-.46,.72,0],.0015,0xe5e2d9,{seg:3})})}
  function zither(u,d,y,yaw,h=.09){group(u,y,d,yaw,()=>{plate([[-.62,-.13],[.5,-.1],[.6,-.04],[.6,.07],[.52,.1],[-.62,.13]],.05,0,h-.05,0,0xc9a878,{rx:-PI/2});plate([[-.63,-.14],[.51,-.11],[.61,-.045],[.61,.075],[.53,.11],[-.63,.14]],.045,0,h-.088,0,0x54261f,{rx:-PI/2});box(-.58,h+.01,0,.09,.03,.26,0x40201c);for(let i=0;i<16;i++){const z=-.1+.0133*i;rod([-.55,h+.028,z*1.05],[.5-.004*i,h+.028,z*.8],.0012,0xe6e0cd,{seg:3});plate([[-.012,0],[.012,0],[0,.028]],.004,-.25+.027*i+(i%2)*.09,h,z,0x8d3a24)}})}
  function drums(u,d,y,yaw){group(u,y,d,yaw,()=>{
    const drumBody=(x,h,z,r,l,tilt=0,ry=0)=>local(x,h,z,tilt,ry,0,()=>{lathe([[r*.9,-l/2],[r*1.04,-l*.25],[r*1.07,0],[r*1.04,l*.25],[r*.9,l/2]],0,0,0,0xb0281f,{seg:22});for(const s of [-1,1]){lathe([[0,0],[r*.93,0],[r*.96,.012],[r*.94,.045],[r*.9,.05]].map(([a,b])=>[a,s*b]),0,s*(l/2-.02),0,0x1f2b38,{seg:22});tube(0,s*(l/2+.005),0,r*.86,.012,0xe7d9bd,{seg:22})}
      const n=mobile?8:12;for(let i=0;i<n;i++){const a=i*2*PI/n,w=2*PI*r*1.07/n;for(const [c,k2]of [[0xe6ad3f,1],[0xb0281f,.62],[0xf2cc63,.3]])plate([[-w/2*k2,0],[0,l*.3*k2],[w/2*k2,0],[0,-l*.3*k2]],.004,r*(1.062+.006*(1-k2))*Math.sin(a),0,r*(1.062+.006*(1-k2))*Math.cos(a),c,{ry:a})}for(const s of [-1,1])lathe([[r*1.0,0],[r*1.035,.008],[r*1.0,.018]],0,s*l*.36,0,0xe6ad3f,{seg:22})})
    drumBody(0,.62,0,.27,.42);for(let i=0;i<4;i++){const a=i*PI/2+.78;rod([.2*Math.cos(a),.42,.2*Math.sin(a)],[.3*Math.cos(a),0,.3*Math.sin(a)],.025,BLACK);const b=a+PI/2;rod([.25*Math.cos(a),.2,.25*Math.sin(a)],[.25*Math.cos(b),.2,.25*Math.sin(b)],.016,BLACK)}
    drumBody(-.31,.98,.1,.145,.25,.35,-.3);drumBody(.02,1.02,.2,.145,.25,.4,0);drumBody(.34,.96,.09,.13,.23,.35,.35)})}
  function lute(u,y,d,yaw,round){group(u,y,d,yaw,()=>{
    const z=-.03;if(round)tube(0,.2,z,.2,.055,0xd2ad7b,{rx:PI/2-.1,seg:24});else{box(0,.17,z,.29,.36,.075,0xc49160,{rx:-.1});tube(0,.24,z+.045,.035,.006,0x2b1a14,{rx:PI/2-.1})}
    const y0=round?.38:.34,y1=y0+(round?.6:.52);rod([0,y0,z-.0],[0,y1,z-.09],.017,0x3c2419);for(let i=0;i<8;i++)box(0,y0+.02+i*.06,z+.016-.009*i,.034,.006,.016,0xeadcbc);plate([[-.035,0],[.035,0],[.05,.13],[0,.1],[-.05,.13]],.03,0,y1,z-.105,0x3a2119);for(const s of [-1,1])for(const h of [.02,.07])rod([0,y1+h,z-.09],[s*.11,y1+h+.01,z-.09],.008,0x2a1813,{seg:5});rod([0,y1,z-.075],[0,.12,z+.04],.0018,0xe8e2d2,{seg:3});box(0,.1,z+.045,.1,.012,.015,0x3c2419)})}
  function pipa(u,y,d,yaw){group(u,y,d,yaw,()=>{for(const s of [-1,1])rod([s*.14,.02,.12],[0,.36,-.05],.012,BLACK);rod([0,.36,-.05],[0,.02,-.2],.012,BLACK);local(0,.2,0,-.16,0,0,()=>{plate([[0,0],[.11,.05],[.15,.16],[.12,.32],[.05,.55],[.022,.72],[-.022,.72],[-.05,.55],[-.12,.32],[-.15,.16],[-.11,.05]],.055,0,0,-.03,0xcf9f66);for(let i=0;i<13;i++)box(0,.24+.036*i,.03,.09-.004*i,.007,.016,0xeadcbc);let p=[0,.72,0];for(let i=1;i<7;i++){const q=[0,.72+.035*i,-.004*i*i];rod(p,q,.02-.001*i,0x3a2119);p=q}ball(0,.94,-.15,.02,.03,.04,0x9a5b2c,{seg:7});for(const s of [-1,1])for(const h of [.77,.83])rod([0,h,-.02],[s*.1,h+.01,-.02],.007,0x2a1813,{seg:5})})})}
  function mannequins(){
    // 白い段の上の三体。白、朱、黒の衣装と、黒衣の扇笠。
    const top=[];for(let i=0;i<=14;i++){const t=i/14;top.push([3.12+1.15*t,10.78+.9*t-.18*Math.sin(PI*t)])}const back=scene.slice(2,12).reverse().map(([u,d])=>[u+.03,d-.02]);plate([...top,...back],.3,0,.012,0,0xe7e5df,{rx:-PI/2})
    const y=.31
    doll(3.22,10.76,y,.42,{body:0xf2ede2,trim:0xb62a2c,skirt:0xefe8dc,pants:0xf4f0e6,hair:1,art:0});doll(3.44,11.24,y,.3,{body:0xc7291e,trim:0xe8a23a,skirt:0xc7291e,pants:0xf6f3ea,hair:0,wide:1,art:1});doll(3.76,11.64,y,.16,{body:0x1c1d25,trim:0x6a8fc0,skirt:0x15161d,pants:0x15161d,hair:0,hat:1,art:2})
  }
  function doll(u,d,y,yaw,o){group(u,y,d,yaw+.25,()=>{
    const skin=0xefc9ae;tube(0,.01,0,.17,.02,0xb9bdbf);for(const s of [-1,1]){rod([s*.07,.02,.02],[s*.075,.85,0],.05,o.pants,{seg:9});ball(s*.07,.05,.05,.04,.035,.09,skin,{seg:7})}
    if(o.wide)lathe([[.31,0],[.33,.02],[.27,.3],[.19,.62],[.15,.82],[.13,.9],[.05,.95],[0,.95]],0,.52,0,o.body,{seg:18,sz:.72});else{lathe([[.2,0],[.215,.02],[.18,.4],[.155,.72],[.115,.92],[.14,1.14],[.145,1.24],[.055,1.34],[0,1.35]],0,.12,0,o.body,{seg:18,sz:.72})}
    const n=14,r=rng(o.art*31+9),colors=o.art===0?[0x2f5f9e,0xc8332d,0xe2ab2f,0x2c7f57,0x1b1b20]:o.art===1?[0xf0c04a,0x3d78a8,0xe9ddbd,0x3b8b62,0xf08a3a]:[0xe5bd4a,0x5f86c4,0xd3d8e4,0x7ba3d8]
    // 裾の刺繍は前身頃の柄として、写真で確認できる位置に限る。
    for(let i=0;i<(mobile?30:62);i++){const t=r(),yy=o.art===0?.16+.5*t:o.art===1?.6+.72*t:.2+.42*t,rad=o.art===1?(.315-.21*(yy-.52)):.205-.07*(yy-.12),a=(r()-.5)*1.9;ball(rad*Math.sin(a),yy,rad*.72*Math.cos(a)+.004,.012+.022*r(),.008+.013*r(),.005,colors[i%colors.length],{seg:5,rz:r()*3})}
    if(o.art===2)for(let i=0;i<8;i++)ball(.03*Math.sin(i*2),1.16+.035*i-.1,.112,.035,.03,.01,i%2?0xe7bd49:0xd9622e,{seg:6})
    for(const s of [-1,1]){const el=[s*.2,1.1,.02],hand=o.art===2?[s*.24,.84,.06]:[s*.06,1.0,.17];rod([s*.14,1.34,0],el,o.wide?.085:.05,o.body,{seg:9});rod(el,hand,o.wide?.075:.04,o.art===2?skin:o.body,{seg:9});ball(hand[0],hand[1],hand[2],.028,.04,.028,skin,{seg:7})}
    tube(0,1.44,0,.038,.12,skin,{seg:10});lathe([[.05,0],[.056,.01],[.05,.045]],0,1.4,0,o.trim,{seg:12});head(1.59,.085,skin,0x1a1413);if(o.hair)for(const s of [-1,1])rod([s*.07,1.6,-.02],[s*.09,1.25,.03],.026,0x1a1413,{seg:7})
    if(o.hat){tube(0,1.72,-.02,.27,.025,0xb08a4d,{seg:24});lathe([[.27,0],[.275,.0],[.272,-.07],[.262,-.07]],0,1.71,-.02,0x3a2a20,{seg:24});for(let i=0;i<26;i++){const a=i*2*PI/26;rod([.268*Math.sin(a),1.66,.268*Math.cos(a)-.02],[.268*Math.sin(a),1.6,.268*Math.cos(a)-.02],.004,0xcaa24e,{seg:3})}for(const s of [-1,1])rod([s*.14,1.68,-.02],[s*.17,.5,-.04],.017,0x15151a,{seg:5})}
  })}
  function screenWall(){
    // 大型LED。枠を付け、壁の弧の弦に平らに据える。
    group(5.42,2.42,12.92,.3,()=>{box(0,0,-.05,2.62,1.62,.1,0x101114);plane(0,0,.004,2.56,1.5,0xffffff,{to:'glow',art:'film',gain:1.02,nx:4,ny:2});for(let i=1;i<4;i++)box(-1.28+.64*i,0,.006,.0025,1.5,.001,0x06070b)
      // 公演中は画面が民画の街並みに変わる。人形と同じ時刻に表示する。
      plane(0,0,.014,2.56,1.5,0xffffff,{to:'folk',lit:false,art:slice('street','streetShow',.04,0,.65,1)})})
  }
  function future(){
    const [u,d,r]=island
    partition(arc(u,d,r-.08,138,256,28),0,HEIGHT,.16,WHITE)
    const left=arc(u,d,r,138,183,18);wall(left,0,HEIGHT,GOLD,{off:-.006,side:-1});wall(left,.12,3.4,0xffffff,{off:-.014,side:-1,to:'print',art:'future',from:.01,until:.97})
    // 開口の右、通路側へ膨らむ金色の壁。青い解説面の下に銅鼓の線刻。
    partition(gold,0,HEIGHT,.16,GOLD,WHITE);wall(gold,1.32,2.86,0xffffff,{off:.09,to:'print',art:'innovate',from:.1,until:.74})
    const R=1.15+.086,bent=(x,y)=>{const a=1.72-x/R;return [8.55+R*Math.sin(a),y,-(17.35+R*Math.cos(a))]},ink=0xe6cd85,o={seg:3}
    for(const q of [.58,.5,.4,.3,.2]){let p=null;for(let i=0;i<=30;i++){const a=i*PI/15,v=bent(q*Math.cos(a),.66+q*Math.sin(a));if(p&&v[1]>.02)rod(p,v,.005,ink,o);p=v}}
    for(let i=0;i<22;i++){const a=i*PI/11,at=q=>bent(q*Math.cos(a),.66+q*Math.sin(a));rod(at(.08),at(.19),.004,ink,o);rod(at(.42),at(.48),.012,ink,o)}
    // 赤い花の陶器鉢と白い台、公式スタンプの赤い台
    group(9.62,0,15.72,.55,()=>{box(0,.5,0,.4,1.0,.4,0xf1efe9);vase(0,1.0,0,.3,[0xc81f24,0xe23a30,0x8d1420],12,0xe8e8ea);for(let i=0;i<16;i++)ball(.115*Math.sin(i*.4),1.09+.03*(i%3),.115*Math.cos(i*.4),.016,.01,.006,0x2d4d86,{seg:5});plane(.1,.72,.204,.12,.2,0xfaf9f4);for(let i=0;i<4;i++)plane(.1,.78-.025*i,.206,.08,.005,0x7a7c80)})
    group(8.5,0,14.26,.6,()=>{box(0,.42,0,.36,.84,.32,0xc9d3dc);box(0,.42,.162,.3,.76,.004,0xe8a59b);box(0,.86,0,.38,.03,.34,0x8d1b22);box(0,.94,-.03,.12,.13,.12,0xcf2128);tube(0,1.03,-.03,.03,.06,0x8d1b22)})
  }
  function innovationRoom(){
    const [u,d]=island,inner=arc(u,d,roomR,150,455,50)
    wall(inner,0,HEIGHT,WHITE,{rows:4});wall(arc(u,d,roomR-.012,216,428,44),.42,3.3,0xffffff,{to:'print',art:'sponsors'})
    // 照明器具会社の展示を載せる白い段と、壁付け画面
    slab(arc(u,d,roomR,182,246,14),-.44,-.01,.012,.74,0xf0eee8);for(let i=0;i<6;i++){const a=(192+i*9)*PI/180;box(u+(roomR-.22)*Math.sin(a),.79,-(d+(roomR-.22)*Math.cos(a)),.09,.1,.06,i%2?0xe9eceb:0x2a2e33,{ry:-a})}
    for(const a of [150,455]){const t=a*PI/180;box(u+2.66*Math.sin(t),HEIGHT/2,-(d+2.66*Math.cos(t)),.05,HEIGHT,a===150?.48:.1,WHITE,{ry:-t})}
    // 案内の丸卓と折り畳み椅子
    tube(5.95,.72,-16.7,.38,.03,0xeeece6,{seg:24});tube(5.95,.37,-16.7,.035,.7,STEEL);tube(5.95,.02,-16.7,.22,.02,STEEL,{seg:18});for(let i=0;i<9;i++)box(5.8+.05*(i%4),.742,-16.6-.09*(i/4|0),.045,.012,.07,[0xc2222b,0xf2f0ea,0x24539a][i%3],{ry:i})
  }
  function rightRoute(){
    // 歴史の映像と、その上の国旗。橙の額縁のように見える大きな横長画面。
    group(WIDTH-.12,2.0,8.35,-PI/2,()=>{box(0,0,-.02,3.3,1.72,.06,0xc7642e);plane(0,0,.016,3.2,1.62,0xffffff,{to:'glow',art:'history',gain:.95,nx:4})})
    wall([[WIDTH-.1,10.4],[WIDTH-.1,12.9]],.2,3.4,0xb98a1f,{off:-.01,side:-1});group(WIDTH-.11,1.9,11.6,-PI/2,()=>{for(const q of [.72,.6,.45,.3])arcBar(0,0,.006,q,0,PI*1.99,.01,0xe6cd85,{both:true});for(let i=0;i<28;i++){const a=i*PI/14;rod([.1*Math.cos(a),.1*Math.sin(a),.007],[.28*Math.cos(a),.28*Math.sin(a),.007],.005,0xe6cd85,{seg:3})}})
    ocop();boatWall()
  }
  function cubby(x,y,w,h,depth,back,frameColor=0x9aa7b5,lit=true){
    box(x,y,-depth+.005,w,h,.01,back);for(const s of [-1,1]){box(x+s*w/2,y,-depth/2,.03,h+.03,depth,WHITE);box(x+s*w/2,y,.003,.036,h+.036,.012,frameColor)}for(const s of [-1,1]){box(x,y+s*h/2,-depth/2,w,.03,depth,WHITE);box(x,y+s*h/2,.003,w+.036,.036,.012,frameColor)}
    if(lit)box(x,y+h/2-.022,-.03,w-.05,.01,.016,0xfff1d8,{to:'glow',gain:1.3})
  }
  function board(x,y,w,h,art){box(x,y,-.0,w+.01,h+.01,.03,0xefe3c6);plane(x,y,.018,w-.02,h-.02,0xffffff,{to:'glow',art,gain:.86})}
  function hoop(x,y,z,r,seed){tube(x,y,z,r,.012,0xe9dcc3,{rx:PI/2,seg:20});arcBar(x,y,z+.01,r,0,PI*2,.012,0xb98a52,{});rod([x,y+r,z],[x,y+r+.05,z],.004,0xb98a52,{seg:4});const c=[0x7a3d22,0xc4562a,0x2c6b72,0x2d5a3a][seed%4];ball(x,y,z+.012,r*.42,r*.26,.008,c,{seg:8,rz:.2});ball(x+r*.38,y+r*.28,z+.012,r*.16,r*.16,.008,c,{seg:7});for(const q of [-.25,-.08,.12,.28])rod([x+q*r,y-r*.15,z+.012],[x+q*r*1.1,y-r*.55,z+.012],.006,c,{seg:4});ball(x-r*.45,y+r*.2,z+.012,r*.1,r*.28,.006,0xd99a35,{seg:6,rz:.6})}
  function bottle(x,y,z,h,c,cap=0xf0c832){lathe([[0,0],[h*.13,0],[h*.13,h*.55],[h*.05,h*.72],[h*.045,h*.88],[0,h*.88]],x,y,z,c,{seg:10});tube(x,y+h*.92,z,h*.055,h*.09,cap,{seg:8});tube(x,y+h*.3,z,h*.134,h*.26,0xf1e4bf,{seg:10})}
  function jar(x,y,z,s,c=0x5c3216){lathe([[0,0],[s*.3,0],[s*.42,s*.3],[s*.44,s*.55],[s*.3,s*.82],[s*.26,s*.9],[s*.3,s],[0,s]],x,y,z,c,{seg:16})}
  function ocop(){
    group(WIDTH-.1,0,14.85,-PI/2,()=>{
      const W=3.5,z=.42;local(0,0,z,0,0,0,()=>{
        const cw=.82,ch=.52,x0=-W/2+cw/2+.11
        // 写真の4列4段。板と品物が市松に並ぶ。
        const plan=['b0','honey','b1','cakes','jar','b2','coffee','b3','b4','rice','b5','tea','sauce','b6','silk','b7']
        plan.forEach((id,i)=>{const x=x0+(i%4)*cw,y=2.62-(i/4|0)*ch;if(id[0]==='b'){box(x,y,-.2,cw,ch,.4,0x7a1620);for(const s of [-1,1]){box(x+s*cw/2,y,.003,.036,ch+.036,.012,0x9aa7b5);box(x,y+s*ch/2,.003,cw+.036,.036,.012,0x9aa7b5)}board(x,y,cw-.05,ch-.05,'goods'+id[1]);return}
          cubby(x,y,cw,ch,.4,0x8f1420);const f=y-ch/2+.018
          if(id==='honey'){hoop(x+.02,y+.02,-.34,.13,0);box(x-.17,f+.11,-.14,.1,.22,.09,0xc8c63a);bottle(x-.02,f,-.12,.22,0x8a4a1c,0xe8e6da);tube(x+.16,f+.05,-.12,.05,.1,0x4a1d18)}
          if(id==='cakes'){box(x+.05,f+.14,-.24,.46,.28,.03,0xd9b02f);for(const [a,b]of [[-.1,.2],[.08,.2],[-.1,.08],[.08,.08]])tube(x+.05+a,f+b,-.21,.055,.03,0xd98d3a,{rx:PI/2});box(x-.25,f+.17,-.2,.03,.34,.24,0x7c2f1b,{ry:.4})}
          if(id==='jar'){jar(x,f,-.2,.32);for(const s of [-1,0,1])rod([x,f+.3,-.2],[x+s*.33+.06,f+.44-.08*Math.abs(s),-.02],.006,0xcfa84a,{seg:4})}
          if(id==='coffee'){hoop(x-.06,y+.03,-.34,.13,2);for(const [a,c]of [[-.26,0x3a87a8],[-.14,0x7dbfd0],[.1,0x9cc6c4],[.26,0xe9ece8]])box(x+a,f+.11+.03*(a>.2),-.13,.1,.22+.06*(a>.2),.06,c,{ry:.15});tube(x-.01,f+.06,-.1,.055,.12,0x5b2017)}
          if(id==='rice'){hoop(x-.07,y+.05,-.34,.14,0);lathe([[0,.02],[.06,.02],[.15,.12],[.155,.13],[.13,.125],[0,.05]],x-.18,f,-.14,0xf5f3ee);box(x+.2,f+.17,-.15,.22,.34,.07,0xd9dc2c);box(x+.2,f+.12,-.112,.18,.1,.004,0x2e8f3a);ball(x+.2,f+.26,-.112,.045,.045,.004,0xffffff,{seg:10})}
          if(id==='tea'){hoop(x-.13,y+.06,-.34,.13,1);box(x+.12,f+.12,-.2,.4,.24,.02,0x15161a);for(let i=0;i<3;i++)box(x+.02+.1*i,f+.12,-.187,.07,.15,.004,i%2?0xcfcfc8:0xb18a3a);box(x-.27,f+.08,-.12,.1,.16,.1,0x5e9b57)}
          if(id==='sauce'){hoop(x+.02,y+.03,-.34,.15,3);for(const a of [-.2,.2])bottle(x+a,f,-.13,.34,0x6a1a12);box(x+.05,f+.1,-.1,.07,.2,.06,0xb9862f)}
          if(id==='silk'){hoop(x-.02,y+.06,-.34,.15,2);local(x,f,-.16,0,0,0,()=>{for(let i=0;i<7;i++)ball(-.24+.08*i,.05+.02*Math.sin(i*2),.02*Math.cos(i),.09,.055,.13,i<4?0x1d6b45:0xc9b77a,{seg:8,rz:.3*Math.sin(i)})})}
        })
        box(0,3.13,-.19,W,.44,.42,RED);plate([[-1.7,-.2],[-1.7,.2],[1.7,.2]],0,0,3.13,.024,0xc8302c);textOCOP(.12,3.13,.03)
        box(-W/2+.03,1.5,-.2,.06,3.0,.42,WHITE);box(W/2-.03,1.5,-.2,.06,3.0,.42,WHITE)
        // 卓上の白い段と茶器
        box(0,.72,-.12,W,.05,.62,0xf4f2ec);box(0,.35,-.18,W,.7,.46,0x8a1a22);for(let i=0;i<5;i++){box(-1.3+.62*i,.84,-.02,.15,.2,.012,0xf7f6f1,{rx:-.15});for(let j=0;j<5;j++)box(-1.3+.62*i,.9-.028*j,-.0+.004*j,.1,.004,.001,0x7a7d80,{rx:-.15})}
        lathe([[0,0],[.13,0],[.14,.03],[.12,.035],[0,.012]],-.95,.746,.06,0x8a5a2c,{sx:1.5});for(let i=0;i<5;i++)tube(-.98+.05*i,.79,.06+.02*(i%2),.02,.05,0xe9ddc2,{top:1.25});box(.3,.76,.04,.26,.02,.18,0x9c6534)
      })
    })
  }
  function textOCOP(x,y,z){const c=0xf3efe9,o={lit:true};arcBar(x-.56,y,z,.115,0,PI*2,.045,c,o);arcBar(x-.22,y,z,.115,PI*.25,PI*1.75,.045,c,o);arcBar(x+.13,y,z,.115,0,PI*2,.045,c,o);box(x+.36,y,z,.045,.275,.004,c);arcBar(x+.41,y+.055,z,.058,-PI/2,PI/2,.045,c,o);for(const s of [0,1])box(x+.385,y+.113-.116*s,z,.07,.045,.004,c)}
  function boatWall(){
    partition(boats,0,HEIGHT,.12,0x12262d);wall(boats,.1,3.5,0xffffff,{off:-.068,side:-1,to:'print',art:'farm',rows:6})
    // 果物と蓮を積んだ小舟、櫂、水甕。
    group(11.16,.0,18.9,.24-PI/2,()=>{
      const n=13,L=1.24;for(let i=0;i<n-1;i++){const f=t=>{const q=Math.sqrt(Math.max(0,1-t*t));return {w:.36*q+.035,b:.03+.25*t*t*t*t,h:.3+.17*t*t}},a=f(-1+2*i/(n-1)),b=f(-1+2*(i+1)/(n-1)),x=-L+2*L*(i+.5)/(n-1),l=2*L/(n-1)
        for(const s of [-1,1]){const ry=Math.atan2(s*(b.w-a.w),l);box(x,(a.b+a.h+b.b+b.h)/4,s*(a.w+b.w)/2*.86,l*1.1,.29,.03,i%2?0x8a4a26:0x7c4020,{ry:-ry,rx:s*.34});box(x,(a.h+b.h)/2+.03,s*(a.w+b.w)/2,l*1.1,.035,.05,0x9c5a30,{ry:-ry})}box(x,(a.b+b.b)/2+.02,0,l*1.05,.03,(a.w+b.w)*.75,0x6d371c)}
      box(0,.27,0,1.75,.03,.5,0x5b3a20);const r=rng(20)
      const fruit=(x,z,s,c,n,k2=1)=>{for(let i=0;i<n;i++)ball(x+(r()-.5)*.24,.33+.06*r()+.045*(i%3),z+(r()-.5)*.24,s,s*k2,s,c,{seg:8})}
      const basket=(x,z,s)=>{lathe([[0,0],[s*.72,0],[s,.12],[s*1.05,.13],[s*.95,.115],[0,.03]],x,.3,z,0xa87840,{seg:14});for(let i=0;i<3;i++)lathe([[s*(.78+.1*i),0],[s*(.81+.1*i),.008],[s*(.79+.1*i),.014]],x,.33+.035*i,z,0x7a5226,{seg:14})}
      for(const [x,z]of [[-.72,.05],[-.33,.12],[.02,-.05]])basket(x,z,.17);lotusBunch(-.72,.42,.05,r);fruit(-.33,.12,.055,0x8fbf3c,7);fruit(-.36,-.14,.065,0x3f8f35,5);fruit(.02,-.05,.04,0xd4352c,11);fruit(.0,.17,.05,0xe58a2a,6);fruit(.28,.1,.075,0xf0e8d5,2,1.35);durian(.5,.42,.13,.1);durian(.3,.42,-.13,.085);basket(.72,.05,.17);fruit(.72,.05,.05,0xf2cf2a,9);box(.78,.56,-.16,.36,.27,.012,0xc97a45,{rx:.35});for(let i=0;i<7;i++){rod([.62+.05*i,.45,-.12],[.62+.05*i,.67,-.2],.004,0xe5b482,{seg:4})}
      for(const [x,z]of [[1.0,-.2],[1.08,-.12]]){rod([x,.1,z],[x+.05,1.62,z-.12],.022,0x9a5128);rod([x-.06,1.62,z-.12],[x+.16,1.63,z-.12],.02,0x9a5128)}rod([-.35,.3,-.24],[-.33,.95,-.27],.03,0xa35b30)
      for(let i=0;i<9;i++)ball(1.15+.09*r(),.07+.08*r(),.32+.12*r(),.045,.03,.045,i%3?0xe667a4:0xf3a5c6,{seg:7})
    })
    jar(11.64,.012,-17.32,.52,0x7b4527);jar(11.44,.012,-17.62,.34,0x8d5330);tube(11.64,.545,-17.32,.17,.03,0xb58a52)
  }
  function lotusBunch(x,y,z,r){for(let i=0;i<(mobile?9:15);i++){const a=i*2.4,q=.05+.018*i,px=x+q*Math.cos(a),pz=z+q*Math.sin(a),h=y+.13+.1*r();rod([x,y-.05,z],[px,h,pz],.006,0x5a8a3a,{seg:4});for(let j=0;j<6;j++){const b=j*PI/3;ball(px+.026*Math.cos(b),h+.022,pz+.026*Math.sin(b),.02,.045,.014,i%3?0xe85a9b:0xf7a7c8,{seg:6,ry:-b,rz:-.45})}if(i%4===0)ball(px+.1,h-.07,pz+.06,.1,.01,.09,0x3f8b43,{seg:9})}}
  function durian(x,y,z,s){ball(x,y,z,s,s*1.1,s,0xb58b28,{seg:10});const r=rng(x*100|0);for(let i=0;i<(mobile?16:34);i++){const v=2*r()-1,a=r()*6.28,q=Math.sqrt(1-v*v);rod([x+s*q*Math.cos(a)*.95,y+s*v,z+s*q*Math.sin(a)*.95],[x+s*q*Math.cos(a)*1.2,y+s*v*1.25,z+s*q*Math.sin(a)*1.2],s*.13,0xd4aa3c,{seg:4,top:.05})}}
  function backWall(){
    partition(relations.slice(0,7),0,HEIGHT,.12,WHITE);wall(relations.slice(0,6),.2,3.45,0xffffff,{off:-.068,side:-1,to:'print',art:'diplomacy',rows:6})
    // 浮彫りの木製の枠飾りと花籠
    group(7.9,1.25,22.98,PI*0-.02,()=>{});group(8.35,0,22.62,0,()=>{box(0,.42,0,.62,.84,.34,0xf0eee8);basketFlower(-.05,.85,0)})
    group(7.35,1.55,22.97,0,()=>{box(0,0,.02,.66,.34,.05,0xa62a22);for(let i=0;i<11;i++)ball(-.3+.06*i,.19+.03*Math.sin(i*1.4),.05,.045,.035,.03,[0x2f7b75,0xc6982e,0x3d6fa5][i%3],{seg:7});for(let i=0;i<5;i++)box(-.24+.12*i,-.02,.052,.07,.2,.012,0x5c1712)})
    // 宝飾の繭と棚田の壁
    partition(jewelry,0,HEIGHT,.16,WHITE);wall(jewelry,.12,3.45,0xffffff,{off:-.09,side:-1,to:'print',art:'terrace',from:.04,until:.96})
    group(8.02,0,19.62,-.6+PI,()=>{slabBase();cocoon()})
    cityIsland()
  }
  function slabBase(){const p=[];for(let i=0;i<24;i++){const a=i*PI/12;p.push([.62*Math.cos(a),.42*Math.sin(a)])}plate(p,.24,0,.012,0,0xf2f0ea,{rx:-PI/2})}
  function basketFlower(x,y,z){lathe([[0,0],[.12,0],[.16,.12],[.15,.13],[0,.05]],x,y,z,0xb3261f,{seg:14});arcBar(x,y+.1,z,.16,0,PI,.014,0xb3261f,{both:true});vase(x,y+.02,z,.17,[0xe8b13a,0xd33a2d,0xf0e4c4],8,0xb3261f)}
  function cocoon(){
    // 砂目の殻。前が縦に裂け、上は尖り、下で左右の縁が合わさる。
    const N=mobile?30:54,M=mobile?30:52,C=[.55,.42,.24],r=rng(15),H=2.62
    const gap=t=>t<.16?.05+.5*t/.16*.6:.35+.62*Math.pow(Math.sin(PI*Math.min(1,(t-.16)/.84)),.8)
    const width=t=>.055+.44*Math.pow(Math.sin(PI*Math.min(1,.2+.8*t)),.9)*(1-.25*t),shell=(i,j,inside)=>{
      const t=j/M,g=gap(t),a=g+(2*PI-2*g)*i/N,ridge=Math.sin(a*2+6.5*t+.6)+.5*Math.sin(a*4-7*t),q=width(t)*(1+.075*ridge)-(inside?.045:0)
      return [q*Math.sin(a)*1.08,.24+H*t,q*Math.cos(a)*.88]}
    const surface=(P,colors,n,m)=>{const q=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)q.push(...P(i,j));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(q.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();k.add(g,null,colors,{shade:()=>.84+.32*r()});g.dispose()}
    surface((i,j)=>shell(i,j,false),C,N,M);surface((i,j)=>shell(N-i,j,true),[.34,.25,.15],N,M)
    for(const e of [0,N])surface((i,j)=>{const a=shell(e,j,false),b=shell(e,j,true),v=i/2;return a.map((x,c)=>x+(b[c]-x)*v)},[.62,.48,.28],2,M)
    // 三枚の棚。頭像は上、胸像は左が高く右が低い。
    for(const [x,y,w]of [[0,1.62,.3],[-.14,1.12,.22],[.13,.86,.24]])ball(x,y,.02,w,.028,w*.8,[.5,.38,.22],{seg:14})
    const T1=0x1c9aa6;for(const [x,y,ry]of [[-.13,1.14,.25],[.14,.88,-.2]])local(x,y,.06,0,ry,0,()=>{lathe([[0,0],[.075,0],[.1,.05],[.092,.12],[.12,.2],[.1,.255],[.04,.28],[.034,.31],[0,.31]],0,0,0,T1,{seg:18,sz:.74});for(let i=0;i<9;i++){const a=(i-4)*.28;ball(.075*Math.sin(a),.24-.045*Math.cos(a),.076*Math.cos(a),.01,.01,.007,i%2?0xf2dc9a:0xd8a83c,{seg:5})}box(.09,.05,.12,.09,.11,.006,0xf3eedf,{rx:-.25})})
    lathe([[0,0],[.045,0],[.04,.07],[0,.08]],0,1.64,.05,T1,{seg:12});ball(0,1.81,.05,.074,.105,.078,T1,{seg:16});ball(0,1.8,.128,.012,.024,.016,T1,{seg:6});ball(0,1.755,.12,.022,.007,.01,0x127983,{seg:6});for(const e of [-1,1]){ball(e*.028,1.825,.118,.018,.005,.008,0x0f6d77,{seg:6});ball(e*.074,1.8,.05,.012,.028,.018,T1,{seg:6})}for(let i=0;i<7;i++)arcBar(0,1.835,.0+.002*i,.095+.013*i,.1,PI-.1,.006,0xc6d2d0,{both:true});for(const x of [-.1,.02])box(x,1.69,.15,.08,.05,.006,0xf3eedf,{rx:-.3})
    tube(.62,.5,.12,.014,1.0,WHITE);tube(.62,.02,.12,.15,.02,WHITE);box(.62,1.05,.12,.2,.27,.014,0xe9ecec,{rx:-.45});plane(.62,1.052,.129,.17,.23,0x23303a,{to:'glow',rx:-.45});for(let i=0;i<4;i++)plane(.62,1.1-.025*i,.128+.011*i,.11,.006,0x8fd6d8,{to:'glow',rx:-.45})
  }
  function cityIsland(){
    partition(cities,0,HEIGHT,.16,WHITE)
    // 曲面の島に沿う縦型の表示。写真で確認した都市名の順。
    const [u,d,r]=island;[[-22,0],[-41,1],[-60,2],[-79,4],[-97,3]].forEach(([deg,i])=>{const a=deg*PI/180;group(u+(r+.06)*Math.sin(a),1.87,d+(r+.06)*Math.cos(a),PI-a,()=>{box(0,0,0,.88,1.52,.06,0x0a0b0d);plane(0,0,.032,.82,1.45,0xffffff,{to:'glow',art:'city'+i,gain:.98})})})
    // 緑の帯と赤い波形、虹の弧の切り絵。その下は白く低い台で、出口側の端だけ一段高い。
    const lower=arc(u,d,r+.02,-104,-12,20);wall(lower,.56,1.05,0x2a7a62,{off:-.09,side:-1,rows:1});wall(lower,.56,.78,0xb5281f,{off:-.096,side:-1,rows:1})
    const N=mobile?26:44;for(let i=0;i<N;i++){const a=(-103+90.5*(i+.5)/N)*PI/180;group(u+(r+.121)*Math.sin(a),.79,d+(r+.121)*Math.cos(a),PI-a,()=>arcBar(0,0,0,.045,PI,PI*2,.05,i%2?0xe8d9ac:0xe07b32,{}))}
    for(let i=0;i<13;i++){const a=(-100+i*7)*PI/180;group(u+(r+.118)*Math.sin(a),.84,d+(r+.118)*Math.cos(a),PI-a,()=>{for(let j=0;j<4;j++)arcBar(0,0,.004*j,.17-.04*j,0,PI,.042,[0x2f8b72,0xe0a93a,0xc7402f,0xf0e3c1][(i+j)%4],{});if(i%3===1){box(0,.13,.02,.16,.08,.01,0xc4482f);plate([[-.12,0],[.12,0],[.07,.05],[-.07,.05]],.01,0,.17,.02,0x8f2c22)}})}
    slab(lower,-.5,-.08,.48,.56,0xf4f2ec);wall(lower,0,.48,0xeceae4,{off:-.49,side:-1,rows:2});const step=arc(u,d,r+.02,-104,-92,4);slab(step,-.5,-.08,.56,.86,0xf4f2ec);for(const p of [[-92,.56,.86],[-104,0,.86],[-12,0,.56]]){const a=p[0]*PI/180;box(u+(r+.31)*Math.sin(a),(p[1]+p[2])/2,-(d+(r+.31)*Math.cos(a)),.02,p[2]-p[1],.42,0xeceae4,{ry:-a})}
  }
  function cuisine(){
    // 奥の角の持ち帰り店。黄土色の壁、右の通用口、厨房の窓口。
    const [[au,ad],[bu,bd]]=stall,L=Math.hypot(bu-au,bd-ad),turn=Math.atan2(bd-ad,bu-au)
    group(au,0,ad,turn,()=>{
      const face=(x0,x1,y0,y1,key,u0,v0,u1,v1)=>{const n=mobile?2:4;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;plane(x0+(x1-x0)*(a+b)/2,(y0+y1)/2,.02,(x1-x0)/n,y1-y0,0xffffff,{to:'print',art:slice('hoian',key+i,u0+(u1-u0)*a,v0,u0+(u1-u0)*b,v1),ny:3,gain:1.12})}}
      const W0=.82,W1=L-.18;box(L/2,1.65,-.1,L,3.3,.02,0xd59a3d);face(0,W0,0,3.3,'ha',0,0,.33,1);face(W0,L,0,.98,'hb',.33,.62,1,1);face(W0,L,2.05,3.3,'hc',.33,0,1,.36);face(W1,L,.98,2.05,'hd',.95,.36,1,.62)
      // 窓口の中。白い棚、紙コップ、パン、調味料を灯りの下に置く。
      const m=(W0+W1)/2,w=W1-W0;box(m,1.51,-.5,w,1.1,.02,0xf6e3bb,{gain:1.2});for(const x of [W0,W1])box(x,1.51,-.25,.03,1.1,.5,0xe6cfa3);box(m,.97,-.2,w,.03,.6,0xe8dcc0);box(m,.99,.17,w+.12,.045,.36,0x4b2f1f);box(m,2.03,-.2,w-.1,.02,.05,0xffe1a8,{to:'glow',gain:1.3})
      for(const y of [1.42,1.74])box(m,y,-.38,w-.06,.02,.2,0xe8e0cf);const r=rng(51);for(let i=0;i<30;i++)box(W0+.1+(w-.2)*(i+.5)/30,1.49+.32*(i%2),-.36,.05,.1+.06*r(),.09,[0xc2332c,0xe9dcc0,0x4c7f52,0xd58b2f][i%4])
      for(let i=0;i<12;i++)tube(W0+.3+.07*i,1.1,.1+.07*(i%2),.034,.16+.05*(i%3),[0x5b2a7a,0xe9d5b0,0xf0ece1][i%3],{top:1.22,seg:10});for(let i=0;i<5;i++)ball(m+.32+.12*i,1.06,.05,.055,.05,.055,0xf3e8d2,{seg:9});lathe([[0,0],[.12,0],[.15,.1],[0,.05]],m+.55,1.01,.2,0xa87840,{seg:12});for(let i=0;i<7;i++)ball(m+.55+.06*Math.cos(i),1.1,.2+.06*Math.sin(i),.045,.03,.06,0xc78b45,{seg:7})
      box(m-.1,1.14,.24,.2,.27,.01,0xf4ead2,{rx:-.15});for(let i=0;i<6;i++)plane(m-.1,1.22-.035*i,.258-.005*i,.14,.012,[0xc9402f,0x9a8c72][i%2],{rx:-.15})
      plane(W0-.17,1.62,.03,.2,.5,0xf6f1e2);for(let i=0;i<9;i++)plane(W0-.17,1.82-.05*i,.032,.14,.006,0x8b8478)
    })
    // 右壁と奥。避難口の扉
    wall([[4.02,21.95],[4.06,25.75]],0,3.3,WHITE,{side:-1});wall([[2.0,25.72],[4.06,25.72]],0,3.3,0xe9e6df,{rows:3});box(3.42,1.05,-25.69,.92,2.1,.04,0xd6d6d2);tube(3.06,1.0,-25.65,.012,.14,STEEL,{rz:PI/2});box(3.42,2.28,-25.68,.44,.18,.04,0x16924f,{to:'glow',gain:1.05});
    // 上部の看板と簀の子、非常口
    group(2.86,0,22.42,.12,()=>{box(0,3.42,0,2.55,1.02,.08,0x7e1630);plane(0,3.42,.043,2.5,.98,0xffffff,{to:'print',art:'cuisine',gain:1.08});box(0,2.8,.03,2.5,.24,.02,0xc4ab7c);for(let i=0;i<26;i++)rod([-1.22+.098*i,2.69,.045],[-1.22+.098*i,2.92,.045],.004,0x8d7448,{seg:3});box(.0,2.62,.08,.4,.2,.05,0x16924f,{to:'glow',gain:1.05});plane(-.05,2.62,.107,.1,.13,0xf4fff4,{to:'glow'})})
    // 品書きの扉と矢印の案内
    group(3.78,0,22.75,-.95,()=>{box(0,1.08,0,.78,1.95,.045,0xd5c49b);plane(0,1.16,.025,.7,1.5,0xffffff,{to:'print',art:'menu'});tube(.32,.92,.05,.012,.13,STEEL,{rz:PI/2})})
    group(4.92,0,20.62,.35,()=>{stand(0,0,1.0,.24,STEEL);box(0,1.2,0,.56,.42,.03,0xb9bdc0,{rx:-.2});plane(0,1.2,.02,.5,.36,0xffffff,{to:'print',art:'arrows',rx:-.2})})
    group(1.86,0,22.78,.9,()=>{tube(0,.18,0,.14,.32,0x7a2b52);vase(0,.2,0,.42,[0xd2336a,0x3f8f3f,0x55a14a],40,0x7a2b52)})
  }
  function leftRoute(){
    // 奥の曲面壁と大型画面、絵葉書の弧の卓、横長画面、風景の帯。
    partition(corner,0,HEIGHT,.12,WHITE);group(.76,1.88,21.2,1.166,()=>{box(0,0,0,2.16,1.76,.05,0x0b0c0e);plane(0,0,.028,2.1,1.7,0xffffff,{to:'glow',art:'curtain',gain:1})})
    const wallL=[[.09,20.0],[.09,11.2]];wall([[.095,20.05],[.095,13.95]],1.22,1.62,0xffffff,{side:-1,off:-.006,to:'print',art:'relief'})
    for(let i=0;i<6;i++){const d=19.55-i*.93;monitor(.15,2.32,d,PI/2,.88,.5,slice('cards','tv'+i,(i*2)/12+.002,.01,(i*2+1)/12-.004,.48))}box(.11,2.32,-17.23,.05,.62,5.65,0x0c0d10)
    // 卓の縁は通路側へふくらむ。
    const table=[];for(let i=0;i<=20;i++){const t=i/20;table.push([.1+.7*Math.pow(Math.sin(PI*(.07+.85*t)),.6),20.9-4.05*t])}plate([[.1,20.9],...table,[.1,16.85]].map(([a,b])=>[a,b]),.13,0,.8,0,0xb98a5b,{rx:-PI/2});plate([[.1,20.9],...table,[.1,16.85]].map(([a,b])=>[a*.985,b]),.02,0,.93,0,0xdcbf97,{rx:-PI/2});for(const d of [18.9])tube(.62,.4,-d,.02,.8,STEEL)
    const r=rng(66);for(let i=0;i<(mobile?39:72);i++){const row=i%3,t=((i/3|0)+.4*r())/(mobile?13:24),d=17.02+3.6*t,u=.22+.17*row+.03*r();group(u,.955,d,PI/2+(r()-.5)*.45,()=>{plane(0,.066,0,.185,.13,0xffffff,{to:'print',art:slice('cards','card'+i%24,(i%12)/12+.002,(i%24<12?0:.5)+.01,(i%12+1)/12-.004,(i%24<12?.5:1)-.02),rx:-.22});plane(0,.06,-.026,.185,.13,0xe9e6dd,{rx:.2})})}
    lathe([[0,0],[.07,0],[.055,.12],[.075,.2],[.02,.26],[0,.26]],.28,.95,-17.35,0x1d2a2a,{seg:14});lathe([[.07,.2],[.15,0],[.155,0],[.075,.2]],.28,1.2,-17.35,0x15463f,{seg:18})
    // 麒麟の一対
    box(.38,.84,-15.3,.6,.06,2.35,0xf0eee8);for(const d of [14.4,16.2])tube(.5,.41,-d,.02,.8,STEEL);qilin(.38,14.85,1);qilin(.38,15.72,-1)
    // フエとクアンニンの大きな壁画、通路の右壁
    wall([[.09,13.9],[.09,10.35]],.05,3.5,0xffffff,{side:-1,off:-.008,to:'print',art:'hue'})
    trainAndCraft();eyes()
  }
  function qilin(u,d,s){
    box(u,.9,-d,.46,.07,.7,0xa31c22);group(u,.935,d,s>0?PI:0,()=>{const B=s>0?0x1f7f78:0xe0a72b,R2=0xb3221f,G=0xe5b030
      ball(0,.27,0,.085,.1,.2,B,{seg:12});ball(0,.33,.01,.05,.06,.17,G,{seg:10});for(const x of [-1,1])for(const z of [-.13,.14]){rod([x*.06,.25,z],[x*.075,.04,z+.02],.032,B,{seg:8});ball(x*.075,.025,z+.045,.035,.025,.055,s>0?0x2d5fa5:0x8a5a1c,{seg:7});for(let i=0;i<3;i++)ball(x*(.085),.2+.03*i,z-.03,.03,.022,.03,R2,{seg:6})}
      ball(0,.43,.2,.065,.09,.08,B,{seg:10});ball(0,.52,.25,.07,.065,.09,B,{seg:10});ball(0,.485,.335,.05,.03,.05,R2,{seg:8});ball(0,.52,.33,.045,.025,.05,G,{seg:8});for(const x of [-1,1]){ball(x*.045,.56,.3,.018,.018,.014,0xffffff,{seg:6});ball(x*.047,.56,.313,.009,.009,.007,0x111111,{seg:5});rod([x*.035,.58,.22],[x*.075,.68,.13],.014,G,{seg:6})}
      for(let i=0;i<14;i++)ball((i%2?1:-1)*(.02+.012*(i%4)),.6-.03*i,.17-.02*i,.035,.032,.05,i%3?R2:G,{seg:6,rx:.6});for(let i=0;i<9;i++)ball(.03*Math.sin(i*1.9),.35+.04*i,-.2-.05*Math.sin(i*.45),.04,.04,.045,i%2?R2:s>0?0xd9a22c:0xc9322a,{seg:6});for(let i=0;i<12;i++)ball(.087*(i%2?1:-1),.29,-.12+.024*i,.01,.03,.014,0xe8d7a4,{seg:5})})
  }
  function trainAndCraft(){
    partition(trainWall,0,HEIGHT,.12,0x6d2b1b);wall(trainWall,.05,3.5,0xffffff,{off:-.068,side:-1,to:'print',art:'train',rows:6})
    // 紙と藤の花房は壁から浮かせた立体
    const r=rng(90);for(let i=0;i<(mobile?70:170);i++){const d=6.0+1.25*r(),l=.35+1.1*r()*r();tile(2.21-.05*r(),3.42-l*r()-.2*r(),-d,.03,.05,.03,[0xe885c6,0xc95cb4,0xf4c3e3,0x9b46a6][i%4],{seg:5})}for(let i=0;i<6;i++){const d=7.7+.18*i;for(let j=0;j<16;j++)ball(2.19,3.4-.085*j,-d+.03*(j%2),.013,.013,.013,0xffdf73,{to:'glow',seg:5,gain:1.2})}
    partition(craftWall,0,HEIGHT,.12,WHITE);wall(craftWall,2.72,3.5,0xffffff,{off:-.3,side:-1,to:'print',art:'craft'});band(craftWall,-.3,0,2.72,0xe9e6df,{down:true})
    // 白い格子棚。各区画に説明板か工芸品。背の赤い区画を交ぜる。
    const len=[0];for(let i=1;i<craftWall.length;i++)len.push(len[i-1]+Math.hypot(craftWall[i][0]-craftWall[i-1][0],craftWall[i][1]-craftWall[i-1][1]));const total=len.at(-1),n=7
    const pose=t=>{const s=t*total;let i=1;while(i<len.length-1&&s>len[i])i++;const q=(s-len[i-1])/(len[i]-len[i-1]),a=craftWall[i-1],b=craftWall[i];return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,Math.atan2(b[0]-a[0],b[1]-a[1])]}
    const cw=total/n;for(let c=0;c<n;c++){const [u,d,a]=pose((c+.5)/n);group(u,0,d,-PI/2-a+.0,()=>local(0,0,.32,0,0,0,()=>{for(let j=0;j<4;j++){const y=.62+.56*j,id=(c*3+j*5)%7,x=0;if((c+j)%2){box(x,y,-.13,cw,.56,.26,0xe9e7e1);for(const s of [-1,1]){box(s*cw/2,y,.003,.034,.59,.012,0xc9ccd0);box(0,y+s*.28,.003,cw,.034,.012,0xc9ccd0)}cardText(x,y,cw-.05,.51,[0xa3431f,0x245f86,0x8f1d25,0xb98a2a,0x6b3a22][id%5],c+j)}else{cubby(x,y,cw-.02,.55,.27,(id%2)?0x9c1b22:0xf5efe0,0xc9ccd0);ware(x,y-.262,-.13,id,c*7+j)}}box(0,.17,-.13,cw,.34,.26,0xece9e2)}))}
    // 銀細工の飾り窓
    partition(paperWall,0,HEIGHT,.12,0x23694a);wall(paperWall,.1,3.45,0xffffff,{off:-.068,side:-1,to:'print',art:'paper'});monitor(3.27,1.95,15.1,-PI/2-.2,.62,.4,slice('cards','tvA',.5,.51,.58,.98))
  }
  function cardText(x,y,w,h,c,seed){box(x,y,.0,w,h,.02,c);const r=rng(seed+7);box(x,y+h*.34,.012,w*.62,.03,.002,0xf3e2b0);box(x,y+h*.24,.012,w*.44,.015,.002,0xf3e2b0);for(let i=0;i<7;i++)plane(x-w*.02*r(),y+h*(.12-.055*i),.0125,w*(.7-.14*r()),.007,0xe9dfcc);if(seed%2)ball(x+w*.24,y-h*.3,.012,w*.12,h*.1,.004,0xe3a93c,{seg:8})}
  function ware(x,y,z,id,seed){
    if(id===0){lathe([[0,0],[.07,0],[.11,.12],[.08,.22],[.05,.26],[.06,.3],[0,.3]],x,y,z,0x2f8f8d,{seg:16})}
    else if(id===1){tube(x,y+.17,z-.05,.15,.02,0x9c2a1c,{rx:PI/2-.2,seg:22});arcBar(x,y+.17,z-.035,.11,0,PI*2,.012,0xe8a03a,{rx:-.2});for(let i=0;i<8;i++)ball(x+.07*Math.cos(i*.785),y+.17+.07*Math.sin(i*.785),z-.03,.018,.018,.006,0xe8a03a,{seg:5})}
    else if(id===2){lathe([[0,0],[.12,0],[.14,.13],[.135,.14],[0,.1]],x,y,z,0xd6b95a,{seg:16});arcBar(x,y+.13,z,.12,0,PI,.014,0xb98f34,{both:true});for(let i=0;i<4;i++)lathe([[.122+.004*i,0],[.128+.004*i,.006],[.124+.004*i,.012]],x,y+.02+.03*i,z,0x8f6f2a,{seg:14})}
    else if(id===3){box(x,y+.05,z,.26,.1,.17,0x24130f);box(x,y+.103,z,.22,.006,.13,0xc79a4a);ball(x,y+.2,z,.07,.075,.07,0xb9902f,{seg:12})}
    else if(id===4){// 銀の皿と扇形の透かし
      for(const [a,r2]of [[-.09,.12],[.13,.07]]){tube(x+a,y+r2+.02,z-.06,r2,.012,0xd9dcdd,{rx:PI/2-.12,seg:22});arcBar(x+a,y+r2+.02,z-.05,r2*.7,0,PI*2,.01,0x9da3a6,{rx:-.12});for(let i=0;i<10;i++)ball(x+a+r2*.45*Math.cos(i*.63),y+r2+.02+r2*.45*Math.sin(i*.63),z-.045,.011,.011,.005,0xa9afb2,{seg:5})}plate([[-.05,.05],[.05,.05],[.07,.12],[0,.24],[-.07,.12]],.01,x+.03,y+.06,z+.02,0xd2d6d8)}
    else if(id===5){lathe([[0,0],[.05,0],[.075,.09],[.06,.17],[.03,.2],[.035,.24],[0,.24]],x-.07,y,z,0xf0eee6,{seg:14});lathe([[0,0],[.05,0],[.06,.06],[.055,.1],[0,.1]],x+.09,y,z,0x3a5fa0,{seg:12});for(let i=0;i<6;i++)ball(x-.07+.074*Math.sin(i),y+.09,z+.074*Math.cos(i),.012,.02,.006,0x31539a,{seg:5})}
    else{box(x,y+.12,z,.2,.24,.09,0x15161b);ball(x,y+.29,z,.05,.06,.05,0xb78b3a,{seg:9});rod([x-.06,y+.2,z+.05],[x+.07,y+.08,z+.05],.008,0xd8b34d)}
  }
  function eyes(){
    // 紺の壁に赤い舟の目の棚。上は船の俯瞰と椰子の帯。
    wall([[.09,10.3],[.09,.2]],0,HEIGHT,0x1d2838,{side:-1,off:-.006});wall([[.1,10.2],[.1,3.5]],2.62,3.55,0xffffff,{side:-1,off:-.012,to:'print',art:'harbour'});wall([[.1,10.2],[.1,3.5]],0,.5,0xffffff,{side:-1,off:-.012,to:'print',art:slice('harbour','harbourB',0,.35,1,1),rows:1})
    const eye=(d,y,w,h,mode,seed)=>group(.13,y,d,PI/2,()=>{
      const up=t=>h*Math.pow(Math.sin(PI*t),.75),N=24,out=[],inn=[];for(let i=0;i<=N;i++){const t=i/N;out.push([(t-.5)*w,up(t)*.62])}for(let i=N-1;i>0;i--){const t=i/N;out.push([(t-.5)*w,-up(t)*.42])}for(const [x,y2]of out)inn.push([x*.88,y2*.8])
      plate(out,.3,0,0,0,0x9b1c28,{holes:[inn]});plate(inn,0,0,0,.02,mode?0xe9e6e2:0x2b1c22,{});const lim=x=>{const t=Math.min(.98,Math.max(.02,x/w+.5));return [up(t)*.62*.8,-up(t)*.42*.8]}
      for(const x of [-w*.2,w*.13]){const [a,b]=lim(x);box(x,(a+b)/2,.15,.03,a-b,.27,0xa32029)}for(const [x,l,yy]of [[-w*.035,w*.3,h*.12],[w*.24,w*.2,0],[-w*.035,w*.3,-h*.12]]){box(x,yy,.15,l,.024,.27,0xa32029);box(x,yy-.016,.26,l*.9,.008,.014,0xffe6c4,{to:'glow',gain:1.3})}for(const x of [-w*.035,w*.24])box(x,lim(x)[0]-.02,.22,w*.2,.01,.016,0xffe6c4,{to:'glow',gain:1.3})
      const r=rng(seed),items=(x,yy)=>{for(let i=0;i<3;i++){const c=[0xc7473a,0x3f7f9c,0xd9a13b,0xe9e2d3,0x7b4b9c,0x3b8a5b][r()*6|0],q=x-.12+.12*i;if(seed%2)bag(q,yy,.14,.1,c);else if(i===1)group(0,0,0,0,()=>{box(q,yy+.1,.12,.15,.19,.02,0xb98a3a,{rx:-.15});box(q,yy+.1,.134,.11,.15,.004,c,{rx:-.15})});else lathe([[0,.012],[.03,0],[.075,.05],[.07,.055],[0,.02]],q,yy,.16,c,{seg:12})}};items(-w*.03,h*.132);items(-w*.03,-h*.108);items(w*.24,.012)})
    eye(8.85,2.28,2.9,1.0,0,2);eye(8.95,1.28,2.9,1.05,1,3);eye(6.15,2.34,2.6,.95,1,4);eye(5.9,1.32,3.0,1.1,0,5);eye(4.2,2.2,1.15,.8,0,7);eye(4.05,1.25,1.0,.9,1,6)
    // 小物の回転什器
    group(.72,0,4.05,.4,()=>{tube(0,.75,0,.02,1.4,BLACK);tube(0,.03,0,.2,.03,BLACK);for(let j=0;j<3;j++)for(let i=0;i<8;i++){const a=i*PI/4+j*.2;rod([0,1.4-.36*j,0],[.19*Math.sin(a),1.42-.36*j,.19*Math.cos(a)],.004,BLACK,{seg:3});box(.2*Math.sin(a),1.31-.36*j,.2*Math.cos(a),.085,.19,.02,j%2?0xf3efe2:0xe7d7ae,{ry:a});box(.212*Math.sin(a),1.32-.36*j,.212*Math.cos(a),.035,.05,.004,[0xc0362f,0x2f6d9c,0xe0a52f,0x3d8b56][(i+j)%4],{ry:a})}})
  }
  function bag(x,y,z,s,c){box(x,y+s*.5,z,s*.95,s,s*.42,c);for(let i=0;i<3;i++)plane(x,y+s*(.2+.27*i),z+s*.214,s*.93,s*.06,0xf0ebdd);for(const q of [-1,1])for(const e of [-1,1])rod([x+e*s*.28,y+s,z+q*s*.12],[x+e*s*.1,y+s*1.45,z+q*s*.1],s*.03,0xe9dcc0,{seg:4});rod([x-s*.1,y+s*1.45,z+s*.1],[x+s*.1,y+s*1.45,z+s*.1],s*.03,0xe9dcc0,{seg:4})}
  function shop(){
    // 左前の角の土産店。看板、白い格子の台、背の棚、籠バッグ。
    group(1.75,0,2.12,PI,()=>{
      box(0,2.78,0,3.2,1.06,.08,0x9c1820);plane(0,2.78,.043,3.14,1.02,0xffffff,{to:'print',art:'souvenir',gain:1.05});ball(.15,3.12,.35,.06,.06,.06,0xfff0c8,{to:'glow',gain:1.5,seg:10});rod([.15,3.18,.35],[.15,3.5,.2],.01,BLACK)
      for(const y of [.5,1.0,1.5,1.98])box(0,y,-1.55,3.1,.03,.34,0xe9e4da);for(const x of [-1.55,-.52,.52,1.55])for(const z of [-1.4,-1.7])rod([x,.02,z],[x,2.05,z],.015,0xcfd2d2);box(0,2.2,-1.35,3.0,.012,.02,0xfff1d8,{to:'glow',gain:1.3})
      const r=rng(101),C=[0xe9e2d2,0x3c7c72,0xc6473c,0xd9a23b,0x2d3f63,0xa3c06b,0xd98ea6,0x5b3b2c];for(let j=0;j<4;j++)for(let i=0;i<(mobile?7:11);i++)bag(-1.4+2.85*(i+.3*r())/(mobile?7:11),[.03,.52,1.02,1.52][j],-1.55,.25+.05*r(),C[r()*8|0])
      // 前の台。下段は灯りの入った白い棚
      local(0,0,-.66,0,0,0,()=>{const W=2.95;box(0,.86,0,W,.045,.72,0xf2efe8);box(0,.04,0,W,.08,.7,0xf2efe8);box(0,.45,-.33,W,.8,.03,0xf6ead2,{gain:1.15});for(let i=0;i<=5;i++)box(-W/2+.015+i*(W-.03)/5,.45,0,.03,.8,.7,0xf2efe8);box(0,.45,0,W,.025,.7,0xf2efe8);for(const y of [.83,.43])box(0,y,.3,W-.1,.01,.02,0xfff1d8,{to:'glow',gain:1.3});for(let j=0;j<2;j++)for(let i=0;i<10;i++)bag(-W/2+.17+.285*i,.09+.385*j,.12,.19,C[(i*3+j)%8])
        // 台上の刺繍袋、立体の葉書、数珠、匙
        for(let i=0;i<8;i++)for(let k2=0;k2<4;k2++)box(-1.3+.21*i,.892+.014*k2,.17+.012*k2,.19,.012,.26,C[(i+k2*2)%8],{ry:(r()-.5)*.12});for(let i=0;i<8;i++){const x=-1.3+.21*i;ball(x,.95,.2,.035,.002,.03,0xd23a4a,{seg:7});ball(x+.03,.95,.23,.02,.002,.035,0x3c8b4d,{seg:6})}box(.92,.94,.1,.95,.1,.5,0xc4532b);for(let i=0;i<12;i++){const x=.5+.078*i;group(x,.99,0,0,()=>{plate([[-.03,0],[.03,0],[.045,.05],[0,.1],[-.045,.05]],.003,0,0,-.1+.05*(i%3),C[(i*5)%8],{ry:.4*(i%3-1)})})}for(let i=0;i<14;i++)lathe([[.03,0],[.036,.006],[.03,.012]],.55+.06*i,1.0,.2,C[(i*3)%8],{seg:10});for(let i=0;i<9;i++)ball(.55+.09*i,1.0,.28,.02,.006,.05,0xb98a4c,{seg:6})})
      // 左の紺の帯に掛けた小物
      box(-1.68,1.4,.02,.32,2.2,.04,NAVY);for(let i=0;i<24;i++)arcBar(-1.78+.09*(i%3),2.0-.13*(i/3|0),.05,.032,0,PI*2,.009,C[(i*5+1)%8],{both:true})
    })
    // 扉の脇、丸椅子に積んだ笠
    const x=3.93,z=-1.72;tube(x,.38,z,.19,.025,BLACK,{seg:16});for(let i=0;i<4;i++){const a=i*PI/2+.7;rod([x+.12*Math.cos(a),.37,z+.12*Math.sin(a)],[x+.17*Math.cos(a),.012,z+.17*Math.sin(a)],.012,BLACK)}
    for(let i=0;i<15;i++){const s=i<9?.24:.2,y=.4+.034*i;lathe([[s,0],[s*.98,.012],[s*.86,.03],[0,i===14?.2:.06]],x,y,z,i%4?0xe9dcbc:0xdfcda4,{seg:18});lathe([[s*.985,0],[s*1.012,.005],[s*.985,.012]],x,y,z,0xb23a2e,{seg:18})}
    // 店の前の列の柱と、公演・献立の案内
    group(6.095,0,2.42,0,()=>{});group(6.1,0,1.35,PI,()=>{});group(5.62,0,-.38,0,()=>{stand(0,0,.9,.18,STEEL);box(0,1.14,0,.68,.5,.03,0xb9bdc0,{rx:-.24});plane(0,1.14,.02,.62,.44,0xffffff,{to:'print',art:'schedule',rx:-.24})})
  }
  function ceiling(){
    // 露出した暗い鉄骨と格子、配管、ケーブル受け。
    const Y=5.15,C=0x1e2023;box(6.1,ROOF-.05,-12.95,12.1,.04,25.6,0x25272a,{both:true});for(let i=0;i<9;i++)box(6.1,ROOF-.32,-(1.2+2.95*i),12.1,.34,.12,0x303236);for(let i=0;i<4;i++)box(1.6+3*i,ROOF-.5,-12.95,.07,.09,25.4,0x2a2c30)
    for(let i=0;i<(mobile?13:18);i++){const d=1+24.2*i/(mobile?12:17);rod([.12,Y,-d],[12.05,Y,-d],.024,C,{seg:5})}for(let i=0;i<9;i++){const u=.8+1.32*i;rod([u,Y+.05,-.3],[u,Y+.05,-25.6],.024,C,{seg:5})}for(let i=0;i<20;i++){const u=.8+1.32*(i%5)*2,d=1.5+(i/5|0)*6.6;rod([u,Y,-d],[u,ROOF-.1,-d],.01,C,{seg:4})}
    for(const u of [4.1,9.9]){for(const s of [-.14,.14])rod([u+s,Y+.36,-.6],[u+s,Y+.36,-25.4],.014,0xb7a98c,{seg:4});for(let i=0;i<(mobile?26:60);i++)box(u,Y+.35,-(.8+i*24.4/(mobile?26:60)),.28,.01,.03,0xb7a98c)}tube(2.4,ROOF-.62,-12.9,.17,24,0x8d9294,{rx:PI/2,seg:12});tube(8.2,ROOF-.7,-15,.14,18,0x8d9294,{rx:PI/2,seg:12})
    // 投光器。レールに沿って壁を向く。
    const spots=[[4.7,9.3,.2],[5.6,9.5,.1],[6.6,9.3,-.1],[7.8,9.2,-.2],[8.9,9.6,-.4],[4.0,10.2,.5],[5.6,16.2,0],[6.3,15.8,1],[7,16.4,2],[6.1,17.3,3],[10.3,13.2,-1.2],[10.2,14.6,-1.3],[10.1,16.1,-1.2],[9.6,18.6,-.8],[8.6,20.9,0],[6.8,21.2,0],[5.2,20.9,.3],[2.0,19.6,1],[1.8,17.8,1.2],[1.6,15.9,1.3],[1.5,14,1.2],[1.4,12.1,1.3],[1.3,10.1,1.2],[1.3,8,1.3],[1.3,6,1.2],[1.6,4.2,.6]]
    for(const [u,d,a]of spots){rod([u,Y,-d],[u,3.98,-d],.008,C,{seg:4});local(u,3.9,-d,.5,a+PI,0,()=>{tube(0,0,0,.052,.2,0x17181a,{rx:PI/2,seg:10});tube(0,0,.102,.043,.008,0xfff0d2,{rx:PI/2,to:'glow',gain:1.7,seg:10})})}
    // 壁の上の曲線の軒天。埋込灯を等間隔に置く。
    const soffit=(p,inner,outer,step)=>{slab(p,inner,outer,3.5,3.78,WHITE);let run=.4;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);run+=l;if(run>step){run=0;const m=(inner+outer)/2,x=b[0]-a[0],z=b[1]-a[1];tube((a[0]+b[0])/2+z/l*m,3.496,-((a[1]+b[1])/2-x/l*m),.05,.01,0xb9b5aa,{seg:12});tube((a[0]+b[0])/2+z/l*m,3.49,-((a[1]+b[1])/2-x/l*m),.034,.01,0xfff3da,{to:'glow',gain:1.6,seg:10})}}}
    soffit(arc(5.9,3.4,3.9,-64,58,30),-.12,1.05,1.05);soffit(scene,-.2,.72,1.3);soffit([[4.69,7.27],[3.72,7.55],[3.08,8.15],[2.93,9.1],[2.978,10.57]],-.1,.6,1.2)
    const [u,d,r]=island;soffit(arc(u,d,r,-104,256,64),-.95,.62,1.5);soffit(boats,-.95,.12,1.15);soffit(relations.slice(0,6),-.85,.12,1.2);soffit(craftWall,-.62,.12,1.3)
    // 土産店の上は、通路の壁から店の看板まで続く三日月形の白い天井。内側の空きに提灯と国旗を下げる。
    plate([[2.42,6.4],[1.75,6.0],[1.12,5.2],[.66,4.2],[.44,3.1],[.4,2.16],[3.3,2.16],[2.62,2.8],[2.2,3.6],[2.12,4.6],[2.36,5.5]],.26,0,3.36,0,WHITE,{rx:-PI/2});for(const [a,b]of [[1.7,5.4],[1.25,4.4],[1.05,3.3],[1.5,2.6],[2.5,2.4]]){tube(a,3.358,-b,.05,.01,0xb9b5aa,{seg:12});tube(a,3.352,-b,.034,.01,0xfff3da,{to:'glow',gain:1.6,seg:10})}
    ball(3.05,3.42,-4.9,.065,.06,.065,WHITE,{seg:12});ball(3.05,3.38,-4.9,.045,.04,.045,0x17181a,{seg:10});ball(9.4,3.42,-20,.065,.06,.065,WHITE,{seg:12});ball(9.4,3.38,-20,.045,.04,.045,0x17181a,{seg:10})
  }
  function lantern(u,y,d,s,c,shape,tassel,dim=1){
    // 絹張りの提灯。骨、木の口金、房まで立体。
    const seg=mobile?10:14,prof=shape===1?[[.2,-1],[.55,-.62],[.92,.0],[1,.32],[.8,.72],[.3,1]]:shape===2?[[.22,-1],[.7,-.72],[1.0,-.15],[1.0,.15],[.7,.72],[.22,1]]:[[.22,-.94],[.68,-.7],[.95,-.3],[1,.05],[.9,.45],[.6,.78],[.22,.96]]
    const H=shape===1?1.25:1;lathe(prof.map(([a,b])=>[a*s,b*s*H]),u,y,-d,c,{to:'glow',art:slice('silk','silk'+((u*7+d*3|0)%4+4)%4,((u*7+d*3|0)%4+4)%4/4,0,(((u*7+d*3|0)%4+4)%4+1)/4,1),seg,gain:dim})
    for(const q of [-1,1])tube(u,y+q*s*H*1.0,-d,s*.24,.028,0xa9843f,{seg:10});ball(u,y-s*H*1.13,-d,s*.1,s*.09,s*.1,0xc7a24e,{seg:7});tube(u,y-s*H*1.13-s*.62,-d,s*.075,s*1.05,tassel,{top:.55,seg:7});rod([u,y+s*H,-d],[u,5.12,-d],.004,0x1b1b1d,{seg:3})
  }
  function lanterns(){
    const C=[0xff8f78,0x86c3ff,0xffd35c,0xb7f0c4,0xffffff,0xff9bb8,0xffb35a,0xa8e6ee],T=[0xe0a020,0xc92338,0x3a8fd0,0xd9b330];let i=0
    // 入口の上の多色の提灯。写真では中央ほど密で高さがそろわない。
    for(const [u,d,y,s]of [[4.35,2.75,3.55,.19],[4.95,2.6,3.85,.23],[5.5,2.85,3.5,.17],[4.65,3.2,3.95,.21],[5.2,3.3,3.45,.16],[5.75,3.25,3.75,.2],[4.25,3.5,3.4,.15],[4.9,3.75,3.7,.2],[5.45,3.75,4.0,.19],[6.05,3.6,3.45,.16],[6.45,3.0,3.75,.21],[7.05,2.75,3.5,.17],[7.5,3.1,3.85,.2],[4.45,4.05,3.85,.17],[5.1,4.2,3.5,.15],[5.75,4.15,3.85,.2],[6.4,4.0,4.05,.18],[7.0,3.6,3.55,.18],[7.7,3.7,3.6,.15],[3.9,3.0,3.6,.18],[6.0,2.7,4.05,.18],[6.75,3.35,4.15,.17]])lantern(u,y,d,s,C[(i*5+2)%8],i%4===1?1:i%3===2?2:0,T[i++%4],.93)
    for(const [u,d,y,s,c]of [[2.75,3.5,3.1,.17,0x9fdcff],[2.95,4.2,2.95,.15,0xff9fc0],[2.6,4.3,3.3,.15,0xa8e6ee],[3.1,3.2,3.35,.14,0xe9f6ff]])lantern(u,y,d,s,c,1,T[i++%4],.95)
    // 奥の細長い提灯群と黄色い繭形の灯り
    for(const [u,d,y,s]of [[5.6,20.6,3.2,.19],[6.0,20.9,2.95,.2],[6.4,20.5,3.4,.21],[5.9,21.2,3.5,.17],[6.7,21.1,3.0,.18],[7.1,20.7,3.25,.19],[5.3,21.0,3.45,.16],[6.35,21.4,3.15,.17],[7.0,21.35,3.6,.18],[7.6,20.95,3.55,.17],[5.7,21.6,2.85,.14],[7.5,21.5,3.05,.15]])lantern(u,y,d,s,[0x9fdcff,0xff9fb0,0xb9f0dc,0xe9f6ff][i%4],i%2,T[i++%4],.95)
    for(let j=0;j<9;j++)lantern(5.15+.47*j,3.12+.07*(j%2),22.35+.03*j,.15,[0xc8232a,0xd8a32c,0x58863c][j%3],0,0xc92338,.55)
    const r=rng(37);for(let j=0;j<(mobile?18:27);j++){const t=j/27,u=10.95-1.75*t-.75*r(),d=16.9+4.7*t+.4*r(),y=2.55+1.0*r(),s=.13+.05*r();local(u,y,-d,0,r()*3,.12*(r()-.5),()=>{ball(0,0,0,s*1.5,s*.72,s*.76,0xffd93b,{to:'glow',gain:1.05,seg:mobile?9:13});for(let q=0;q<(mobile?0:5);q++){const a=q*PI/2.5;for(let e=-2;e<2;e++){const f=x=>[s*1.52*Math.sin(x),s*.735*Math.cos(x)*Math.cos(a),s*.775*Math.cos(x)*Math.sin(a)];rod(f(e*.72),f((e+1)*.72),.0022,0xb87c12,{seg:3})}}rod([0,s*.7,0],[0,5.1-y,0],.003,0x222222,{seg:3})})}
    // 飲食店の前の青と白の提灯
    for(const [u,d,y,s,c]of [[2.35,22.85,2.46,.24,0x9fdcff],[2.8,22.95,2.36,.17,0xf6e6df],[3.35,22.8,2.42,.23,0xa8e4ff],[2.45,23.25,2.62,.16,0xffd2c9],[3.05,23.35,2.55,.19,0xbff0ff],[3.6,23.4,2.7,.14,0xffb9b0],[2.55,23.9,2.75,.15,0xf6e6df],[2.85,24.1,2.72,.14,0xff9d92]])lantern(u,y,d,s,c,i%2,T[i++%4],.95)
    // 舞台の上の円筒の絵灯籠
    for(let [u,d,y,h]of [[5.0,8.2,3.85,.72],[5.7,9.0,3.65,.6],[6.3,8.4,4.05,.8],[6.9,9.2,3.6,.62],[7.4,8.5,3.9,.7],[8.0,9.3,3.7,.62],[8.6,8.6,3.95,.72],[4.5,9.3,3.7,.62],[5.2,10.0,3.95,.66],[6.1,10.0,3.55,.6],[6.9,10.3,4.05,.7],[8.7,9.8,3.55,.58],[9.2,9.1,3.85,.66],[7.7,10.2,4.0,.62],[4.9,10.9,4.1,.66],[5.9,10.9,3.9,.6]]){const q=i++%4;y-=.58;tube(u,y,-d,.145,h,0xffffff,{to:'glow',art:slice('scroll','scroll'+q,q/4,0,(q+1)/4,1),open:true,seg:mobile?14:22,gain:.96});for(const s of [-1,1])lathe([[.144,0],[.15,.006],[.144,.012]],u,y+s*h/2-.006,-d,0x7d2a2a,{seg:16});tube(u,y-h/2+.02,-d,.138,.006,0xfff1cf,{to:'glow',gain:1.15,seg:16});for(const a of [0,2.1,4.2])rod([u+.14*Math.cos(a),y+h/2,-d+.14*Math.sin(a)],[u,y+h/2+.22,-d],.003,0x1b1b1d,{seg:3});rod([u,y+h/2+.22,-d],[u,5.12,-d],.004,0x1b1b1d,{seg:3})}
    // 舞台の柱に下げた赤い灯
    for(const [u,d]of [[6.8,10.55],[8.98,10.85]]){lathe([[.05,-.17],[.105,-.13],[.115,0],[.105,.13],[.05,.17]],u,1.52,-d,0xd0202a,{to:'glow',gain:.8,seg:14});for(let j=0;j<8;j++)lathe([[.112,0],[.118,.003],[.112,.006]],u,1.41+.03*j,-d,0x9c1420,{seg:12});rod([u,1.69,-d],[u,1.88,-d],.003,BLACK,{seg:3});tube(u,1.27,-d,.012,.12,0xa3121c,{seg:5})}
  }
  function flags(){
    // 国旗の連なり。星は切り抜き板で、布に緩い傾きを付ける。
    const star=(s)=>Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?s*.382:s;return [r*Math.cos(a),r*Math.sin(a)]}),shape=star(.062)
    let n=0;const strand=(a,b,sag,count)=>{const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),-(a[2]+(b[2]-a[2])*t)],yaw=-Math.atan2(b[2]-a[2],b[0]-a[0]);let q=p(0);for(let i=1;i<=10;i++){const c=p(i/10);rod(q,c,.0035,0x8f1a1c,{seg:3});q=c}
      const m=mobile?Math.ceil(count*.6):count;for(let i=0;i<m;i++){const [x,y,z]=p((i+.5)/m);local(x,y,z,.16*Math.sin(n*2.1),-yaw+PI+.1*Math.sin(n*1.3),.05*Math.sin(n*1.7),()=>{plane(0,-.115,0,.32,.22,0xc71f27);for(const s of [-1,1])plate(shape,0,0,-.115,s*.003,0xffd62e,{both:true})});n++}}
    for(let i=0;i<5;i++)strand([11.95,3.35+.1*(i%2),5.9+1.05*i],[9.1+.35*(i%2),3.45,6.4+1.0*i],.28,7)
    for(let i=0;i<13;i++)strand([.2,3.3+.12*(i%3),20.6-.78*i],[3.4-.065*i,3.42,20.3-.76*i],.3,9)
    strand([3.4,3.6,3.2],[8.4,3.55,4.6],.18,10);strand([2.3,3.34,5.2],[2.75,3.34,2.6],.12,7)
  }
}
