// X03 丘の中。昇降機の前室、「わたしを聴く」、円形の「わたしを祝う」、北面へ抜ける出口、物販の間口。
// 平面と寸法は hall-x03-plan.js の推定に従う。形・素材・器具は会期写真に見えるものだけを組む。
import * as T from './lib/three.module.min.js'
import {forge,V,random} from './hall-x03-kit.js'
import {F0,F1,SILL,ring,gates,spot,stage,screens,listen,passage,lobby,post,seats,petals,wayWest,wayEast,wayLevel,shop,cab} from './hall-x03-plan.js'

// 頂点に付ける種別。十の位以上が部屋、一の位が素材。hall-x03-look.js の式と対応する。
export const LISTEN=0,RING=20,WAY=40,CAB=60,SHOP=80
export const matte=0,hide=1,floor=2,lamp=3,cedar=4,metal=5,cloth=6,led=7,ink=8,glassy=9,dots=10
const TAU=Math.PI*2

// 天井の矩形の灯。[u, v, 照らす向き(u,v), 強さ]。壁の光の円錐が写真に出る位置へ置く。
export const floods=[[7.95,-8.25,-.42,0,1],[11.45,-10.9,.42,0,1],[11.45,-6.75,.42,.06,1],[9.55,-5.55,-.3,.24,.8],[9.75,-8.55,0,0,.8],[7.9,-11.55,-.1,-.28,.85],[10.6,-11.75,0,-.32,.6]]

function bench(k,line){
  // 途中を曲線で補い、天面の平たい断面に皮を張る。両端は床へ向かって薄くすぼまる。
  const path=new T.CatmullRomCurve3(line.map(([u,v])=>V(u,0,v))),size=new T.CatmullRomCurve3(line.map(([,,w,h])=>V(w,h,0)))
  const N=line.length*9,rows=[],foot=[],long=path.getLength(),fall=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
  for(let i=0;i<=N;i++){
    const t=i/N,p=path.getPoint(t),q=path.getTangent(t).normalize(),s=size.getPoint(t),nu=-q.z,nv=q.x,d=Math.min(t,1-t)*long,row=[]
    const w=Math.max(.02,s.x*Math.sqrt(1-(1-Math.min(1,d/.30))**2)),h=Math.max(.05,s.y*(.34+.66*fall(0,.62,d))*(1+.05*Math.sin(t*long*2.3+line[0][0]*3)))
    for(let j=0;j<=22;j++){
      const a=Math.PI*j/22,c=Math.cos(a),e=Math.sin(a),y=Math.pow(Math.max(0,e),.40)*h*(1+.07*c*Math.sin(t*long*1.4+line[0][1])),x=Math.sign(c)*Math.pow(Math.abs(c),.52)*w*(1-.10*Math.pow(y/h,4))
      row.push(V(p.x+nu*x,F0+.03+y,p.z+nv*x))
    }
    rows.push(row);foot.push([p.x,p.z,nu,nv,w])
  }
  k.sheet(rows,(i,j)=>{const g=1-.30*Math.pow(Math.abs(j-11)/11,4);return [160*g,86*g,94*g]},LISTEN+hide)
  for(const row of [rows[0],rows.at(-1)])for(let j=1;j<row.length;j++)k.tri(row[0].clone().lerp(row.at(-1),.5),row[j-1],row[j],[120,64,70],LISTEN+hide)
  // 床からわずかに浮いた黒い見切り。
  for(const s of [1,-1])k.sheet([.001,.05].map(y=>foot.map(([a,b,x,z,w])=>V(a+s*x*w*.93,F0+y,b+s*z*w*.93))),0x08080a,LISTEN+matte)
  // 皮の継ぎ目。二枚の端が細く重なる。
  for(const t of [.31,.67]){
    const row=rows[Math.round(t*N)]
    k.tube(row.map(p=>p.clone().add(V(0,.001,0))),.0045,0x5a2c32,LISTEN+hide,5)
  }
}
function petal(k,[u,v,turn,H,W]){
  // 壁際に立つ花弁。裾は広く厚く、先は薄く尖って壁へもたれる。
  k.place([u,F0,v],turn,()=>{
    const rows=[]
    for(let i=0;i<=24;i++){
      const t=i/24,w=W*Math.pow(Math.max(.0004,1-Math.pow(t,1.55)),.60)*(1+.10*Math.sin(t*3.1)),d=.155*(1-t)*(1-.35*t)+.022,row=[]
      for(let j=0;j<=24;j++){const a=TAU*j/24;row.push(V(Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.8)*w+.13*t*t,.02+H*t,-.09*t+Math.sin(a)*d*(1+.22*Math.cos(a*2)*(1-t))))}
      rows.push(row)
    }
    k.sheet(rows,(i,j)=>{const g=.80+.24*i/24;return [160*g,88*g,96*g]},LISTEN+hide,true)
    // 下寄りの片側に、色の濃い四角い当て革がある。
    k.sheet(rows.slice(3,12).map(row=>row.slice(2,7).map(p=>V(p.x*1.006,p.y,p.z+.005))),[108,44,46],LISTEN+hide)
    k.tube(Array.from({length:12},(_,i)=>{const x=-W*.62+W*.5*i/11;return V(x,.36+.10*(i/11)**2,.115-.02*Math.abs(i-5.5)/5.5)}),.0045,0x5a2c32,LISTEN+hide,5)
  })
}

function listenRoom(k){
  const dark=0x1b1b26,top=3.46
  k.prism([...listen],F0,F0,0x676274,LISTEN+floor,{side:false})
  k.prism(lobby.map(([u,v])=>[u,v]),F0,F0,0x565768,LISTEN+floor,{side:false})
  k.prism(passage,F0,F0,0x3c3c4a,LISTEN+floor,{side:false})
  const [a,b,c,e]=passage
  // 壁。前室の戸口は北、円形へ抜ける戸口は斜めの面にある。
  k.wall([[5.95,-9.42],[5.9,-9.42],[5.9,-12.4],[12.2,-12.4],[12.2,-4.2],[9.45,-4.2],b],F0,top,dark,LISTEN+matte)
  k.wall([c,[7.2,-6.85],[7.2,-9.42],[7.05,-9.42]],F0,top,dark,LISTEN+matte)
  k.wall([b,c],F0+2.12,top,dark,LISTEN+matte)
  k.wall([a,b],F0,2.7,0x14141b,LISTEN+matte);k.wall([c,e],F0,2.7,0x14141b,LISTEN+matte)
  k.prism(passage,2.7,2.7,0x08080c,LISTEN+matte,{side:false})
  k.wall([[5.95,-9.42],[7.05,-9.42]],F0+2.12,top,dark,LISTEN+matte)
  k.wall([[5.34,-7.44],[5.34,-6.95],[7.1,-6.95],[7.1,-9.42],[7.05,-9.42]],F0,2.72,0x1a1b25,LISTEN+matte)
  k.wall([[5.34,-8.76],[5.34,-9.42],[5.95,-9.42]],F0,2.72,0x1a1b25,LISTEN+matte)
  k.wall([[5.34,-8.76],[5.34,-7.44]],F0+2.16,2.72,0x1a1b25,LISTEN+matte)
  k.prism(lobby,2.72,2.72,0x0b0b10,LISTEN+matte,{side:false})
  k.prism(listen,top,top,0x07070a,LISTEN+matte,{side:false})
  // 戸口の見切りと、開けたまま寄せた扉。取手はレバー式。
  for(const [p,q] of [[b,c],[[7.05,-9.42],[5.95,-9.42]]])for(const m of [p,q])k.box(m[0],F0+1.06,m[1],.07,2.12,.07,0x0b0b0f,LISTEN+matte,.8)
  const turn=Math.atan2(-(a[1]-b[1]),a[0]-b[0]),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
  k.place([mid[0],F0,mid[1]],turn,()=>{
    k.box(-.28,1.03,-.045,.86,2.06,.04,0x23242e,LISTEN+matte)
    k.rod(V(.05,1.0,-.09),V(-.07,1.0,-.09),.011,0xa7a8b2,LISTEN+metal,6);k.rod(V(.05,1.0,-.05),V(.05,1.0,-.1),.012,0xa7a8b2,LISTEN+metal,6)
  })
  // 壁の細い目地と幅木。
  for(let v=-11.9;v<-4.4;v+=1.22)k.box(12.194,1.76,v,.008,3.4,.012,0x08080c,LISTEN+matte)
  for(let u=6.9;u<12;u+=1.22)k.box(u,1.76,-12.394,.012,3.4,.008,0x08080c,LISTEN+matte)
  for(let v=-9.3;v<-6.9;v+=1.22)k.box(7.206,1.76,v,.008,3.4,.012,0x08080c,LISTEN+matte)
  k.wall([[5.905,-12.395],[12.195,-12.395],[12.195,-4.205]],F0,F0+.06,0x050508,LISTEN+matte)
  // 皮を巻いた柱。縦のしわと上下の締まりを付ける。
  const skin=[]
  for(let i=0;i<=26;i++){
    const y=F0+(top-F0)*i/26,row=[]
    for(let j=0;j<=20;j++){
      const t=TAU*j/20,r=post.r*(1.02-.12*Math.sin(Math.PI*i/26))+.012*Math.sin(t*3+i*.35)+.006*Math.sin(t*7-i*.8)
      row.push(V(post.u+Math.cos(t)*r,y,post.v+Math.sin(t)*r))
    }
    skin.push(row)
  }
  k.sheet(skin,(i,j)=>j%5?[120,66,60]:[104,56,54],LISTEN+hide,true)
  for(const line of seats)bench(k,line)
  for(const p of petals)petal(k,p)
  // 天井の鉄骨、配管、灯の台座。
  for(const v of [-11.5,-9.75,-8.0,-6.25,-4.7])k.box(9.7,top-.13,v,5.0,.2,.11,0x23222b,LISTEN+matte)
  for(const u of [8.15,9.3,10.9,11.65])k.box(u,top-.3,-8.3,.05,.05,8.1,0x2b2a34,LISTEN+matte)
  k.rod(V(10.1,3.05,-12.2),V(10.1,3.05,-4.4),.075,0x1b1a21,LISTEN+matte,10)
  for(const [u,v,w] of [[8.55,-7.1,.7],[10.3,-9.4,.9],[8.4,-10.6,.6]])k.box(u,2.98,v,.028,.028,w,0x8f90a4,LISTEN+metal,.5)
  for(const [u,v,du,dv] of floods){
    k.box(u,3.24,v,.44,.09,.27,0x202028,LISTEN+matte);k.rod(V(u,3.28,v),V(u,top,v),.018,0x202028,LISTEN+matte,6)
    k.quad(V(u-.2,3.193,v-.115),V(u+.2,3.193,v-.115),V(u+.2,3.193,v+.115),V(u-.2,3.193,v+.115),0xf4f0ff,LISTEN+lamp)
  }
  // 奥の壁の小さな標示。写真では絵柄を判読できないため、額と濃淡だけを置く。
  k.box(11.35,2.02,-4.215,.17,.17,.012,0xa9aabc,LISTEN+matte);k.box(11.35,2.02,-4.223,.125,.125,.008,0x2a2a38,LISTEN+matte);k.box(11.35,2.02,-4.228,.05,.075,.006,0x9a9bb0,LISTEN+matte)
  // 前室の足元灯。
  k.box(6.2,2.69,-8.1,.34,.04,.14,0x191920,LISTEN+matte);k.quad(V(6.06,2.668,-8.16),V(6.34,2.668,-8.16),V(6.34,2.668,-8.04),V(6.06,2.668,-8.04),0xe8e4ff,LISTEN+lamp)
}

function ringRoom(k,glass){
  const f=random(5167),R=ring.r,top=3.6,[cu,cv]=[ring.u,ring.v]
  const circle=(r,n=96)=>Array.from({length:n},(_,i)=>spot(TAU*i/n,r))
  k.prism(circle(R+.02),F0,F0,0x25242b,RING+floor,{side:false})
  k.prism(circle(R+.16,72),top,top,0x060608,RING+matte,{side:false})
  // 映像より上の黒い帯。開口の上もつながる。
  k.wall(circle(R+.005),ring.top,top,0x0c0c10,RING+matte,true)
  for(const line of screens)k.wall(line.map(([u,v])=>[cu+(u-cu)*1.012,cv+(v-cv)*1.012]),F0,ring.top+.05,0x050507,RING+matte)
  for(const line of screens)k.wall(line.map(([u,v])=>[cu+(u-cu)*.9985,cv+(v-cv)*.9985]),F0,F0+.05,0x08080a,RING+matte)
  // 裏方の開口の奥は暗い袖だけを見せる。
  {const c=gates.back,p=[c-gates.half,c+gates.half]
    k.wall([spot(p[0]),spot(p[0],R+1.1),spot(p[1],R+1.1),spot(p[1])],F0,ring.top+.02,0x050507,RING+matte)
    k.prism([spot(p[0],R-.05),spot(p[0],R+1.1),spot(p[1],R+1.1),spot(p[1],R-.05)],F0+.002,F0+.002,0x0d0d11,RING+matte,{side:false})}
  // 天井の円盤と中央の穴。創造の木の真下にある。
  k.lathe([[.56,3.93],[.56,3.44],[.585,3.415],[1.1,3.395],[1.65,3.41],[2.02,3.46],[2.12,3.52],[2.12,3.57]],0x55555a,RING+matte,64)
  k.lathe([[0,3.9],[.56,3.9]],0xb9bab8,RING+lamp,40)
  // 放射状の鉄骨と、その間の斜材。
  const rim=(a,r)=>{const u=Math.cos(a)*r,v=Math.sin(a)*r;return [u,v]}
  const reach=a=>{ // 円盤の中心から映像の壁まで
    const dx=Math.cos(a),dz=Math.sin(a),b=-(cu*dx+cv*dz),c=cu*cu+cv*cv-(R-.1)**2
    return -b+Math.sqrt(b*b-c)
  }
  const beam=(a,b,w,h,c)=>{
    const L=a.distanceTo(b),m=a.clone().add(b).multiplyScalar(.5)
    k.place([m.x,m.y,m.z],Math.atan2(-(b.z-a.z),b.x-a.x),()=>{
      k.box(0,h/2-.008,0,L,.016,w,c,RING+metal);k.box(0,-h/2+.008,0,L,.016,w,c,RING+metal);k.box(0,0,0,L,h-.03,.014,c,RING+metal)
    },0,Math.asin((b.y-a.y)/L))
  }
  const spokes=18,ends=[]
  for(let i=0;i<spokes;i++){
    const a=TAU*(i+.35)/spokes,r=reach(a),[u,v]=rim(a,2.05),[p,q]=rim(a,r)
    beam(V(u,3.42,v),V(p,3.34,q),.1,.17,0x6d6c73)
    ends.push([a,r])
  }
  for(let i=0;i<spokes;i++){
    const [a,r]=ends[i],[b,s]=ends[(i+1)%spokes],lift=i%2
    const [p,q]=rim(a,r*(lift?.62:.9)),[t,w]=rim(b,s*(lift?.9:.62))
    beam(V(p,3.45,q),V(t,3.45,w),.07,.09,0x4e4d55)
    if(i%3===0){const [x,z]=rim(a,r*.72);k.rod(V(x,3.4,z),V(x,3.05,z),.022,0x74737a,RING+metal,7)}
  }
  // 円盤を囲む杉の束。数枚ずつ端をずらして扇に並ぶ。
  const wood=[[222,190,142],[232,204,160],[206,168,118],[240,216,176],[214,178,132]]
  const bundle=(a,r,y,n,long,twist,tilt)=>{
    const [u,v]=rim(a,r)
    k.place([u,y,v],-a+twist,()=>{
      let slip=0
      for(let i=0;i<n;i++){
        slip+=.09*(f()-.42)
        const L=long*(.78+.34*f()),z=(i-(n-1)/2)*.104,c=wood[Math.floor(f()*5)]
        k.box(slip+L*.2,.012*Math.sin(i*1.9),z,L,.045,.088,c,RING+cedar,.030*(i-(n-1)/2)*(twist>0?1:-1))
        if(i%3===1)for(const e of [-.36,.36])k.box(slip+L*.2+L*e,-.0235+.012*Math.sin(i*1.9),z,.016,.004,.016,0x2c2119,RING+matte)
      }
    },0,tilt)
  }
  for(let i=0;i<23;i++){
    const a=TAU*(i+.6*f())/23
    bundle(a,2.30+.42*(i%3)+.24*f(),3.20+.10*f()-(i%3)*.07,4+Math.floor(f()*5),1.0+.6*f(),(f()-.5)*1.15,.05-.20*f())
  }
  for(let i=0;i<13;i++){
    const a=TAU*(i+f())/13,[u,v]=rim(a,3.5+.8*f())
    k.box(u,3.16+.1*f(),v,1.15+.55*f(),.035,.075,wood[i%5],RING+cedar,-a+1.2+.7*(f()-.5))
  }
  // 投影機。支柱で吊り、映像の壁へ向ける。
  for(let i=0;i<11;i++){
    const a=TAU*(i+.2)/11,[u,v]=spot(a,4.95)
    k.rod(V(u,top,v),V(u,3.06,v),.028,0x2c2c32,RING+metal,8)
    k.place([u,2.97,v],-a,()=>{
      k.box(0,0,0,.44,.15,.5,0x3a3a41,RING+metal);k.box(0,-.079,0,.4,.006,.46,0x9a9aa4,RING+metal)
      k.rod(V(.2,.01,.09),V(.29,.01,.09),.05,0x15151a,RING+ink,14);k.rod(V(.288,.01,.09),V(.293,.01,.09),.036,0xdfe8ff,RING+lamp,14)
      for(let j=0;j<5;j++)k.box(-.222,.045-.022*j,0,.004,.008,.4,0x1a1a20,RING+matte)
    })
  }
  // 小型の拡声器。
  for(let i=0;i<8;i++){const a=TAU*(i+.62)/8,[u,v]=spot(a,R-.16);k.box(u,2.78,v,.17,.25,.18,0x17171b,RING+matte,-a)}
  k.box(...(()=>{const [u,v]=spot(gates.out,R-.07);return [u,2.74,v]})(),.34,.34,.1,0x1d2420,RING+matte)

  // 演奏台。下縁が光り、上は黒。
  const S=[stage.u,stage.v],y=F0+stage.h
  k.place([S[0],0,S[1]],0,()=>{
    k.lathe([[0,y],[stage.r-.02,y],[stage.r,y-.012],[stage.r,F0+.055]],0x101013,RING+ink,72)
    k.lathe([[stage.r-.035,F0+.055],[stage.r-.035,F0+.018]],0xffedd2,RING+led,72)
    k.lathe([[stage.r-.05,F0+.018],[stage.r-.05,F0]],0x08080a,RING+matte,72)
    const toMid=Math.atan2(cu-S[0],cv-S[1])
    k.place([0,y,0],toMid,()=>{
      // 左右の台と、円筒の立体映像器。
      for(const s of [-1,1]){
        // 台は上へわずかにすぼまる。筒の中は、小さな蓋の下で回る光の点が像を結ぶ。
        const at=[s*1.12,0,.62],low=[[-.28,-.27],[.28,-.27],[.28,.27],[-.28,.27]],high=low.map(([x,z])=>[x*.80,z*.80])
        k.place(at,0,()=>{for(let i=0;i<4;i++){const [a,b]=low[i],[c,d]=low[(i+1)%4],[e,g]=high[i],[p,q]=high[(i+1)%4];k.quad(V(c,.0,d),V(a,.0,b),V(e,1.08,g),V(p,1.08,q),0x0b0b0d,RING+ink)}k.box(0,1.075,0,.45,.012,.434,0x0d0d10,RING+ink)})
        k.place([at[0],1.08,at[2]],0,()=>{
          k.lathe([[.188,0],[.188,.018],[.176,.022]],0x1c1c20,RING+metal,28);k.lathe([[.06,.392],[.06,.425],[0,.428]],0x17171b,RING+metal,16);k.rod(V(0,.02,0),V(0,.10,0),.05,0x101013,RING+metal,12)
          k.lathe([[0,.09],[.125,.09],[.125,.375],[0,.375]],0xffffff,RING+dots,24)
          glass.place([S[0],0,S[1]],0,()=>glass.place([0,y,0],toMid,()=>glass.place([at[0],1.08,at[2]],0,()=>glass.lathe([[.18,.02],[.18,.41],[.06,.411]],0xcfe0ea,0,28))))
        })
        k.box(s*1.42,.33,.1,.3,.6,.32,0x111114,RING+matte);k.box(s*1.42,.33,.262,.25,.5,.006,0x202024,RING+matte)
      }
      // 鍵盤と台、太鼓、譜面台、集音の支柱。
      k.box(-.32,.92,-.1,1.3,.085,.3,0x111115,RING+ink)
      for(let i=0;i<36;i++)k.box(-.92+i*.0338,.967,-.17,.0305,.012,.135,0xe9e8e2,RING+matte)
      for(let i=0;i<36;i++)if([1,2,4,5,6].includes(i%7))k.box(-.937+i*.0338,.978,-.14,.017,.014,.085,0x0a0a0c,RING+ink)
      for(const s of [-1,1]){k.rod(V(-.32-s*.42,.02,-.24),V(-.32+s*.42,.88,-.24),.014,0x35353b,RING+metal,7);k.rod(V(-.32-s*.42,.02,.02),V(-.32+s*.42,.88,.02),.014,0x35353b,RING+metal,7)}
      const drum=(x,z,r,h,b,c)=>k.place([x,b,z],0,()=>{
        k.lathe([[r,0],[r,h]],c,RING+cedar,28);k.lathe([[0,h+.004],[r*.98,h+.004]],0xe6e0d2,RING+matte,28)
        for(const q of [.012,h-.012])k.lathe([[r+.008,q-.012],[r+.012,q],[r+.008,q+.012]],0xb9bac0,RING+metal,28)
        for(let j=0;j<8;j++){const a=TAU*j/8;k.rod(V(Math.cos(a)*(r+.012),.03,Math.sin(a)*(r+.012)),V(Math.cos(a)*(r+.012),h-.03,Math.sin(a)*(r+.012)),.006,0xb9bac0,RING+metal,5)}
        for(let j=0;j<3;j++){const a=TAU*j/3+.4;k.rod(V(Math.cos(a)*(r+.02),h*.6,Math.sin(a)*(r+.02)),V(Math.cos(a)*(r+.1),-b,Math.sin(a)*(r+.1)),.008,0xa2a3aa,RING+metal,5)}
      })
      drum(.42,.28,.2,.38,.2,[176,120,78]);drum(-.28,.62,.17,.22,.42,[150,92,58]);drum(.62,-.42,.17,.3,.24,[60,40,34])
      k.place([.2,.9,-.52],.2,()=>k.lathe([[.012,.018],[.1,.012],[.2,0]],0xb59a55,RING+metal,28),.12);k.rod(V(.2,.02,-.52),V(.2,.9,-.52),.01,0xa2a3aa,RING+metal,6)
      const stand=(x,z,h,bx,bz,mic)=>{
        for(let j=0;j<3;j++){const a=TAU*j/3+x;k.rod(V(x,.16,z),V(x+Math.cos(a)*.26,.01,z+Math.sin(a)*.26),.009,0x18181c,RING+metal,6)}
        k.rod(V(x,.12,z),V(x,h,z),.011,0x18181c,RING+metal,7)
        if(mic){k.rod(V(x-bx*.25,h-.08,z-bz*.25),V(x+bx,h+.22,z+bz),.008,0x18181c,RING+metal,6);k.rod(V(x+bx,h+.22,z+bz),V(x+bx*1.14,h+.24,z+bz*1.14),.022,0x2b2b30,RING+metal,9)}
        else k.box(x,h+.05,z,.46,.3,.012,0x141417,RING+matte,bx)
      }
      stand(-.95,-.62,1.36,.42,.2,true);stand(.95,-.72,1.42,-.4,.24,true);stand(.12,-.98,1.1,.2,0,false);stand(-.62,-.86,1.12,-.35,0,false)
      k.place([-.3,0,-.75],0,()=>{k.lathe([[0,.47],[.17,.47],[.18,.44],[.17,.42]],0x18181b,RING+matte,22);for(let j=0;j<4;j++){const a=TAU*j/4+.7;k.rod(V(Math.cos(a)*.1,.42,Math.sin(a)*.1),V(Math.cos(a)*.2,0,Math.sin(a)*.2),.01,0x46464c,RING+metal,6)}})
    })
  })
}

function exitWay(k){
  const navy=0x15161f,H=2.71
  // 床は北面の口から内側へ約1/16で下り、奥は水平。
  const row=[];for(let i=0;i<=22;i++){
    const v=-16.52+(9.9)*i/22,at=p=>{for(let j=1;j<p.length;j++)if(v>=p[j][1]-.001)return p[j][0]+(p[j-1][0]-p[j][0])*(v-p[j][1])/(p[j-1][1]-p[j][1]);return p.at(-1)[0]}
    row.push([V(at(wayWest),wayLevel(v)+.003,v),V(at(wayEast),wayLevel(v)+.003,v)])
  }
  k.sheet(row,0x63656c,WAY+floor)
  k.wall(wayWest,F0-.02,H,navy,WAY+matte);k.wall(wayEast,F0-.02,H,navy,WAY+matte)
  k.prism([...wayWest,...[...wayEast].reverse()],H-.004,H-.004,0x12131d,WAY+matte,{side:false})
  // 口から見て左の壁の手すりと受け金物。
  const rail=[V(3.34,1.12,-15.95),V(3.34,1.03,-14.1),V(3.34,.96,-11.4)]
  k.tube(rail,.018,0x9da2ab,WAY+metal,9,true);k.rod(rail[0],V(3.34,.9,-15.95),.018,0x9da2ab,WAY+metal,9)
  for(const [y,v] of [[1.1,-15.5],[1.045,-14.4],[1.0,-13.1],[.97,-11.9]])k.tube([V(3.34,y,v),V(3.365,y-.05,v),V(3.405,y-.05,v)],.011,0x9da2ab,WAY+metal,6)
  // 警告の点状鋲。
  for(let i=0;i<20;i++)for(let j=0;j<4;j++)k.place([1.78+i*.0745,wayLevel(-15.75+j*.075)+.003,-15.75+j*.075],0,()=>k.lathe([[.016,0],[.013,.006],[0,.0065]],0xc7cbce,WAY+metal,7))
  for(const v of [-15.0,-12.4,-9.2]){const u=v>-11?1.8:2.5;k.place([u,H-.012,v],0,()=>k.lathe([[0,0],[.045,0],[.06,.006]],0xfff2df,WAY+lamp,14))}
  k.box(3.395,1.25,-16.18,.02,.2,.12,0xd9dbde,WAY+matte)
}

function mercato(k,glass){
  // 間口 1.5 m の売店。左の濃紺の壁、照明付きの棚、帳場、奥の幕までが写真に見える範囲。
  const {u0,u1,v1}=shop,navy=0x1b2c72,y0=SILL,H=2.9,f=random(31)
  k.prism([[u0,-15.98],[u1,-15.98],[u1,v1],[u0,v1]],y0,y0,0x8b8d93,SHOP+floor,{side:false})
  k.prism([[-.24,-16.52],[1.26,-16.52],[1.26,-15.98],[-.24,-15.98]],y0+.002,y0+.002,0x85878d,SHOP+floor,{side:false})
  k.wall([[u0,-15.98],[u0,v1],[u1,v1],[u1,-15.98]],y0,H,navy,SHOP+matte)
  k.wall([[u0,-15.98],[-.24,-15.98]],y0,H,navy,SHOP+matte);k.wall([[1.26,-15.98],[u1,-15.98]],y0,H,navy,SHOP+matte);k.wall([[-.24,-15.98],[1.26,-15.98]],2.42,H,0xf0eee6,SHOP+matte)
  k.wall([[1.26,-15.98],[1.26,-16.5]],y0,2.7,navy,SHOP+matte);k.wall([[-.24,-15.98],[-.24,-16.5]],y0,2.7,navy,SHOP+matte)
  k.prism([[u0,-15.98],[u1,-15.98],[u1,v1],[u0,v1]],H,H,0x141d4a,SHOP+matte,{side:false})
  k.drape([[u0+.05,v1+.12-.2],[u1-.62,v1+.12-.2]],y0+.02,H-.1,0x1a2f86,SHOP+cloth,{seed:9,fold:.17,deep:.035})
  // 引き戸は開けたまま左へ寄る。黒い框と硝子。
  for(const v of [-15.92,-15.12])k.box(1.2,y0+1.08,v,.035,2.16,.05,0x15161a,SHOP+metal);for(const y of [y0+.04,y0+2.14])k.box(1.2,y,-15.52,.035,.07,.84,0x15161a,SHOP+metal)
  glass.quad(V(1.2,y0+.08,-15.9),V(1.2,y0+.08,-15.14),V(1.2,y0+2.1,-15.14),V(1.2,y0+2.1,-15.9),0xb7c8da,0)
  // 照明付きの白い棚板と小物の列。小物は名称を判読できないため濃淡と寸法だけ。
  k.box(1.325,1.42,-14.72,.05,1.95,.42,0xf3f1ea,SHOP+lamp)
  for(let r=0;r<9;r++)for(let c=0;c<3;c++)k.box(1.285,2.22-.205*r,-14.86+.14*c,.035,.1+.05*f(),.075,[0x20242c,0xe05a3c,0x2f8fc4,0xf0c93e,0x3aa56b,0xffffff][Math.floor(f()*6)],SHOP+matte)
  for(const v of [-15.6,-15.0,-14.4]){k.rod(V(1.18,H-.02,v),V(1.14,H-.16,v),.012,0x202128,SHOP+metal,6);k.rod(V(1.16,H-.12,v),V(1.1,H-.24,v),.034,0x24252c,SHOP+metal,10);k.rod(V(1.1,H-.24,v),V(1.098,H-.245,v),.027,0xfff0d4,SHOP+lamp,10)}
  // 硝子の陳列箱。包丁四本と、緑の蓋の茶の瓶が四本。
  k.box(1.1,y0+.45,-14.12,.44,.9,.62,0x182456,SHOP+matte);k.box(1.1,y0+.925,-14.12,.44,.05,.62,0x3b2c22,SHOP+cedar)
  const grip=[0xd9d8d0,0x8f9fb4,0x1f7a50,0x8c2430]
  for(let i=0;i<4;i++){
    const y=y0+1.03+.07*i,v=-14.33+.13*i
    k.box(1.12,y,v,.13,.026,.03,grip[i],SHOP+metal);k.box(1.05,y,v,.014,.03,.034,0xb99c5a,SHOP+metal)
    if(i===3)k.prism([[.92,v-.006],[1.045,v-.024],[1.045,v+.024],[.86,v+.012]],y-.001,y+.001,0xd8dade,SHOP+metal)
    k.rod(V(1.14,y0+.95,v),V(1.14,y,v),.006,0xcfd6dc,SHOP+metal,6)
  }
  for(const [a,b] of [[[.88,-14.43],[.88,-13.81]],[[.88,-13.81],[1.32,-13.81]],[[.88,-14.43],[1.32,-14.43]]])glass.quad(V(a[0],y0+.95,a[1]),V(b[0],y0+.95,b[1]),V(b[0],y0+1.36,b[1]),V(a[0],y0+1.36,a[1]),0xbcd0de,0)
  for(let i=0;i<4;i++)k.place([1.22-.095*i,y0+1.37,-13.98],0,()=>{
    k.lathe([[.026,0],[.029,.02],[.028,.1],[.031,.12],[.022,.15],[.015,.158]],[186,204,178],SHOP+glassy,14);k.lathe([[.0315,.045],[.0315,.095]],i%2?0xd84a3a:0x3c9a55,SHOP+matte,14);k.lathe([[.0165,.156],[.0165,.18],[0,.18]],0x169a50,SHOP+matte,14)
  })
  // 帳場、紙の案内、掛け具、扇風機、天井の空調。
  k.box(.34,y0+.47,-13.72,.62,.94,.42,0x1a2a6a,SHOP+matte);k.box(.34,y0+.955,-13.72,.66,.03,.46,0x243684,SHOP+matte)
  k.box(.44,y0+.68,-13.935,.21,.297,.006,0xeef0ee,SHOP+matte);k.box(.46,y0+1.07,-13.7,.24,.17,.012,0x101116,SHOP+metal,.2);k.box(.2,y0+1.0,-13.66,.13,.05,.18,0x202229,SHOP+matte)
  k.rod(V(.02,y0+.02,-13.5),V(.02,y0+1.78,-13.5),.016,0xb8bcc2,SHOP+metal,8);k.place([.02,y0,-13.5],0,()=>k.lathe([[0,.025],[.15,.02],[.16,0]],0x24252b,SHOP+metal,20))
  for(const y of [1.28,1.7])k.rod(V(-.2,y0+y,-13.5),V(.2,y0+y,-13.5),.013,0xb8bcc2,SHOP+metal,7)
  k.tube([V(-.17,y0+1.32,-13.5),V(0,y0+1.46,-13.5),V(.17,y0+1.32,-13.5)],.012,0xc9a064,SHOP+cedar,7);k.tube([V(0,y0+1.46,-13.5),V(.012,y0+1.51,-13.5),V(-.01,y0+1.53,-13.5)],.004,0xb8bcc2,SHOP+metal,5)
  k.rod(V(-.22,y0+.02,-14.0),V(-.22,y0+.98,-14.0),.013,0x1b1c21,SHOP+metal,8);k.place([-.22,y0,-14],0,()=>k.lathe([[0,.02],[.17,.018],[.175,0]],0x1b1c21,SHOP+metal,22));k.box(-.12,y0+.98,-14.0,.3,.016,.2,0x24252b,SHOP+matte)
  k.box(.08,2.62,-14.4,.86,.17,.3,0xe8e6de,SHOP+matte);k.box(.08,2.6,-14.555,.78,.09,.006,0xa9a69a,SHOP+matte);for(let i=0;i<6;i++)k.box(.08,2.565+.014*i,-14.56,.78,.004,.004,0x6f6d66,SHOP+matte)
}

export function lower(){
  const k=forge(),glass=forge()
  listenRoom(k);ringRoom(k,glass);exitWay(k);mercato(k,glass)
  return {k,glass}
}

// かごと扉。意匠は公表・撮影とも見つからず、無地の仕上げに留めた推定。
export function car(){
  const {u0,u1,v0,v1,door0,door1}=cab,H=2.3,k=forge(),c=0xb9b4aa
  k.prism([[u0-.24,v0],[u1+.18,v0],[u1+.18,v1],[u0-.24,v1]],0,0,0x4c4a48,CAB+floor,{side:false})
  k.prism([[u0-.24,v0],[u1+.18,v0],[u1+.18,v1],[u0-.24,v1]],H,H,0xe6e3dc,CAB+matte,{side:false})
  k.wall([[u0,v0],[u1,v0]],0,H,c,CAB+metal);k.wall([[u0,v1],[u1,v1]],0,H,c,CAB+metal)
  for(const u of [u0,u1]){k.wall([[u,v0],[u,door0]],0,H,c,CAB+metal);k.wall([[u,door1],[u,v1]],0,H,c,CAB+metal);k.wall([[u,door0],[u,door1]],2.12,H,c,CAB+metal)}
  for(const [a,b] of [[u0-.24,u0],[u1,u1+.18]])for(const v of [door0,door1])k.wall([[a,v],[b,v]],0,2.12,0x77706a,CAB+metal)
  for(const v of [v0+.05,v1-.05]){k.rod(V(u0+.25,.86,v),V(u1-.25,.86,v),.018,0xd5d4d0,CAB+metal,9);for(const u of [u0+.4,(u0+u1)/2,u1-.4])k.rod(V(u,.86,v),V(u,.86,v+(v<-8?-.05:.05)),.009,0xd5d4d0,CAB+metal,6)}
  k.box((u0+u1)/2,H-.012,(v0+v1)/2,1.3,.012,1.0,0xfffaf0,CAB+lamp)
  k.box(u1-.02,1.12,door1+.16,.02,.5,.13,0x8d8a86,CAB+metal);for(let i=0;i<3;i++)k.place([u1-.032,1.0+.11*i,door1+.16],0,()=>k.box(0,0,0,.008,.045,.045,0xf0ede4,CAB+lamp))
  k.wall([[u0+.004,v0+.006],[u1-.004,v0+.006]],0,.16,0x6d6964,CAB+metal);k.wall([[u0+.004,v1-.006],[u1-.004,v1-.006]],0,.16,0x6d6964,CAB+metal)
  return k
}
// 二枚の戸の片側。中央から左右に開く。side は -1 が北、1 が南。
export function leaf(u,side,color=0x8d745c,kind=CAB+metal){
  const k=forge(),w=(cab.door1-cab.door0)/2,m=(cab.door0+cab.door1)/2
  k.box(u,1.06,m+side*w/2,.045,2.12,w-.004,color,kind)
  k.box(u,1.06,m+side*.004,.047,2.12,.006,0x3a2f27,CAB+matte)
  return k
}
export const leafWidth=(cab.door1-cab.door0)/2
export {F0,F1}
