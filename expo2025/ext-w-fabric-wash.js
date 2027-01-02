// トイレ3の手洗い、鏡、白いタイル、手すり、壁板の継ぎ目（トイレ担当W）。
// 位置は TOTO（トートー）の納入事例2582の平面図と「洗面コーナー」「外手洗いコーナー」の写真、
// 形は同じ写真と建築映像 MB7nU7RRbug の45秒（別のカメラ）から測った。写真は貼らない。
const chrome=0xc7c8c8,white=0xe4e5e6,dark=0x23242a,tileWhite=0xd4d5d6
// 108mm角のタイル。目地を含めて111mm。奥の壁で縦10.2枚と数えた。
const pitch=.111
export function washFittings(kit,place,xy){
  const {strip,pipe,surface,collide}=kit
  // 平面図の2点を結ぶ壁。d は a からの長さ、l は壁の芯から部屋側への距離。
  const run=(a,b)=>{
    const [x,z]=xy(a),[X,Z]=xy(b),L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L
    const p=(d,l)=>place(x+u*d-v*l,z+v*d+u*l),f=(d,l,y)=>{const [i,j]=p(d,l);return [i,y,j]}
    const to=q=>{const [i,j]=xy(q);return (i-x)*u+(j-z)*v}
    return {L,p,f,to}
  }
  const solid=(rings,color)=>{
    const points=rings.flat(),n=rings[0].length,faces=[]
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;faces.push(a,a+n,b,b,a+n,b+n)}
    surface(points,faces,color)
  }
  const tube=(pts,r,color,kind='鋼板',n=8)=>{for(let i=1;i<pts.length;i++)pipe(pts[i-1],pts[i],r,color,kind,n)}
  // タイルの目地。face は壁の芯からタイルの表まで。
  function joints({p},d0,d1,y0,y1,face){
    for(let y=y1;y>y0+.01;y-=pitch)strip(p(d0,face),p(d1,face),Math.max(y0,y-.0035),y,.0024,0x6b6d71)
    for(let d=d0;d<d1;d+=pitch)strip(p(d,face),p(d+.0032,face),y0,y1,.0024,0x6b6d71)
  }
  function tiles(a,b,y0,y1,face){
    const r=run(a,b);strip(r.p(0,face-.0045),r.p(r.L,face-.0045),y0,y1,.009,tileWhite);joints(r,0,r.L,y0,y1,face+.0005)
  }
  // 角の丸い四角い陶器。back は壁側の縁、top は縁の高さ。
  function bowl({f},d,back,top,W,D,drop){
    const ring=(w,l0,l1,y)=>Array.from({length:28},(_,k)=>{
      const t=k*Math.PI/14,c=Math.cos(t),s=Math.sin(t),e=q=>Math.sign(q)*Math.abs(q)**.2
      return f(d+w*e(c),back+(l0+l1)/2+(l1-l0)/2*e(s),y)
    })
    const w=W/2
    solid([ring(w*.30,D*.20,D*.55,top-drop),ring(w*.80,.02,D*.90,top-drop*.72),ring(w*.97,.0,D*.98,top-drop*.30),ring(w,.0,D,top-.008),ring(w-.004,.004,D-.004,top),
      ring(w-.022,.105,D-.020,top),ring(w-.030,.112,D-.028,top-.018),ring(w*.72,.14,D*.80,top-.075),ring(.022,.19,.235,top-.085),ring(.002,.21,.214,top-.085)],white)
    const q=f(d,back+.2125,top-.083);pipe(q,[q[0],top-.079,q[2]],.021,0x8a8b8a,'鋼板',12)
    // 右に弓なりの水栓、左に短い水石けん入れ
    const b=back+.052,x=d+.075,y=top
    pipe(f(x,b,y),f(x,b,y+.012),.024,chrome,'鋼板',12)
    tube([f(x,b,y),f(x,b,y+.105),f(x,b+.012,y+.140),f(x,b+.040,y+.158),f(x,b+.075,y+.155),f(x,b+.104,y+.134),f(x,b+.116,y+.112)],.0105,chrome,'鋼板',10)
    pipe(f(d-.075,b,y),f(d-.075,b+.004,y+.082),.018,chrome,'鋼板',12);pipe(f(d-.075,b-.012,y+.078),f(d-.075,b+.070,y+.092),.011,chrome,'鋼板',10)
  }
  // 台の下の配管。床まで下りる2本と、折れた排水管、白い箱、黒い線。
  function under({f,p},d,l,y){
    for(const [x,q,r]of [[d+.035,l+.02,.016],[d+.105,l-.05,.011]]){
      pipe(f(x,q,.011),f(x,q,y),r,chrome,'鋼板',10);pipe(f(x,q,.011),f(x,q,.022),r+.017,chrome,'鋼板',12)
    }
    pipe(f(d+.035,l+.02,y-.075),f(d+.035,l+.02,y-.035),.026,chrome,'鋼板',12)
    pipe(f(d+.105,l-.05,y-.17),f(d+.105,l-.01,y-.17),.013,chrome)
    tube([f(d-.10,.085,y-.26),f(d-.05,.10,y-.33),f(d+.01,.12,y-.32),f(d+.04,.13,y-.22),f(d+.03,.13,y-.08)],.0045,dark,'普通',6)
    strip(p(d-.165,.088),p(d-.050,.088),y-.265,y-.190,.045,white)
  }
  const mirror=({p},d0,d1,y0,y1)=>strip(p(d0,.072),p(d1,.072),y0,y1,.022,0x5e6466,'鋼板')
  // 壁から出る U 字の手すり。上下の横棒を先でつなぎ、先に床までの脚が付く。
  function grab({f,p},d){
    const r=.017,o=.60,y=.815,h=.62,m=(y+h)/2,R=(y-h)/2
    for(const t of [y,h]){pipe(f(d,.066,t),f(d,.078,t),.040,chrome,'鋼板',14);pipe(f(d,.07,t),f(d,o-R,t),r,chrome,'鋼板',10)}
    tube(Array.from({length:9},(_,k)=>{const a=Math.PI*(k/8-.5);return f(d,o-R+R*Math.cos(a),m+R*Math.sin(a))}),r,chrome,'鋼板',10)
    pipe(f(d,o-R-.02,.01),f(d,o-R-.02,h),r,chrome,'鋼板',10);pipe(f(d,o-R-.02,.011),f(d,o-R-.02,.02),.038,chrome,'鋼板',14)
    collide(p(d,.06),p(d,o),.05)
  }
  // 小便器。上は平らで、開いた口が下へ細くなり、先のとがった受けが前へ出る（納入事例と映像56・59秒）。
  // 1段ずつ、[高さ, 半分の幅, 前への出, 口の半分の幅, 奥の面]。口の幅が0の段は前が閉じている。
  const urinalRows=[[.10,.085,.10,0,0],[.15,.140,.205,0,0],[.225,.172,.310,0,0],[.295,.183,.368,0,0],[.330,.186,.385,.012,.366],[.348,.187,.380,.045,.300],[.385,.188,.362,.082,.190],
    [.45,.189,.325,.118,.105],[.56,.190,.268,.143,.072],[.72,.190,.218,.150,.062],[.86,.190,.196,.150,.060],[.915,.190,.190,.148,.062],[.940,.190,.188,.128,.120],[.950,.190,.187,.100,.180],[.955,.190,.187,0,0],[.990,.190,.184,0,0],[1.0,.184,.178,0,0]]
  function urinal(at,d){
    const ring=([y,w,f,iw,ib])=>{
      const o=[[w,0],[w,f*.55],[w,f-.035],[w-.010,f-.010],[w-.026,f]],m=[]
      for(let k=0;k<13;k++){const a=Math.PI*k/12,x=Math.cos(a);m.push(iw?[x*iw,f-(f-ib)*Math.sin(a)**.8]:[x*(w-.030),f+(y<.3?.045*Math.sin(a)*f/.385:0)])}
      return [...o,...m,...o.map(([x,z])=>[-x,z]).reverse()].map(([x,z])=>at(d+x,y,z))
    }
    const rows=urinalRows.map(ring),top=rows.at(-1),n=top.length
    const mid=[0,1,2].map(k=>top.reduce((a,p)=>a+p[k],0)/n);solid([...rows,top.map(()=>mid)],white)
    pipe(at(d,.875,.060),at(d,.872,.071),.013,dark,'普通',12)
  }
  // 車いすの人が寄りかかる枠。上に U 字の棒、左右に前へ出る輪。
  function frame(at,d){
    const o=.40,R=.09
    const up=[at(d-.29,.60,.01),at(d-.29,.60,o-R),at(d-.29,.75,o),at(d-.29,1.12,o),at(d-.21,1.21,o),at(d+.21,1.21,o),at(d+.29,1.12,o),at(d+.29,.75,o),at(d+.29,.60,o-R),at(d+.29,.60,.01)]
    tube(up,.017,chrome,'鋼板',10)
    for(const x of [-.29,.29]){tube([at(d+x,.92,.01),at(d+x,.92,o+.12),at(d+x,.86,o+.20),at(d+x,.78,o+.20),at(d+x,.72,o+.12),at(d+x,.72,.01)],.017,chrome,'鋼板',10);for(const y of [.60,.72,.92])pipe(at(d+x,y,.002),at(d+x,y,.014),.04,chrome,'鋼板',14)}
  }
  return {
    joints,run,tiles,urinal,frame,
    // 壁に埋めた消火器の箱。返り値は、字を描く面の4つの角。
    extinguisher(a,b,q){
      const r=run(a,b),d=r.to(q),w=.15,l=.0625
      strip(r.p(d-w-.012,l-.003),r.p(d+w+.012,l-.003),.02,.80,.010,0x2c2b2a);strip(r.p(d-w,l),r.p(d+w,l),.032,.788,.012,0x17171a)
      pipe(r.f(d+w-.03,l+.004,.42),r.f(d+w-.03,l+.010,.42),.012,0x3c3c3f,'普通',10)
      return [[d-w,.60],[d+w,.60],[d+w,.785],[d-w,.785]].map(([x,y])=>r.f(x,l+.021,y))
    },
    // 壁に付く洗面器。at は平面図の座標、rim は縁の高さ、bars は手すりの位置
    wall(a,b,at,{rim=.85,bars=[],glass}={}){
      const r=run(a,b)
      for(const q of at){const d=r.to(q);bowl(r,d,.071,rim,.50,.42,.155);under(r,d,.235,rim-.15);collide(r.p(d-.19,.337),r.p(d+.19,.337),.391)}
      for(const q of bars)grab(r,r.to(q))
      if(glass)mirror(r,r.to(glass[0]),r.to(glass[1]),1.22,2.0)
    },
    // 広間の手洗い。白い天板に、四角い洗面器を3つ置く。
    counter(a,b,n){
      const r=run(a,b),d0=.058,d1=r.L-.058,y=.80
      strip(r.p(d0,.314),r.p(d1,.314),y-.038,y,.512,0xd6d6d4)
      strip(r.p(d0,.0625),r.p(d1,.0625),y,y+.43,.009,tileWhite);joints(r,d0,d1,y,y+.43,.0675)
      mirror(r,d0,d1,1.30,2.14)
      for(let k=0;k<n;k++){const d=d0+(d1-d0)*(k+.5)/n;bowl(r,d,.115,y+.105,.50,.36,.104);under(r,d,.27,y-.04)}
      collide(r.p(0,.31),r.p(r.L,.31),.50)
    },
    // 壁に付いた黒い輪（手洗いの奥の壁の上）
    ring(a,b,q,y){const r=run(a,b),d=r.to(q);tube(Array.from({length:25},(_,k)=>r.f(d+.093*Math.cos(k*Math.PI/12),.068,y+.093*Math.sin(k*Math.PI/12))),.010,0x17181b,'普通',6)},
    // 壁板の継ぎ目。横は床から1.41m、縦は0.91mごと。
    boards(a,b,width,top){
      const r=run(a,b),c=0x2a2a2e;if(r.L<.3)return
      strip(r.p(0,0),r.p(r.L,0),1.408,1.412,width+.0035,c)
      for(let d=.91;d<r.L-.06;d+=.91)strip(r.p(d-.002,0),r.p(d+.002,0),.0,top,width+.0035,c)
    }
  }
}
