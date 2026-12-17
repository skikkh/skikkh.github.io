// 進歩の広場 82-0。会場点群 06OC95980A と Shinpo-12、13。
// 建物の座標軸から見て入口は−15度。中央の腰掛けは柱心から約34mmずれる。
const cos15=.9659258263,sin15=.2588190451,hex=.8660254038
const cx=.032,cz=-.0116,seat=.858,edge=.24
const seatAngle=-15.23*Math.PI/180,cSeat=Math.cos(seatAngle),sSeat=Math.sin(seatAngle)

// 地図で閉じていた入口と室内の範囲だけを上書きする。外では元の地形・障害物を使う。
export function iceBlock(x,z){
  const dx=x+254.086,dz=z-56.14
  const a=dx*.99577531-dz*.09182335,b=dz*.99577531+dx*.09182335
  const up=a*cos15-b*sin15,across=Math.abs(b*cos15+a*sin15)
  // 入口の側板は室内側の半幅約0.61mから外へ広がる。角にも歩行者の余裕を取る。
  if(up>2.61&&up<4.98&&across<.355+.205*Math.max(0,up-2.93))return false
  const u=Math.abs(a),v=Math.abs(b)
  const wall=Math.max(u,v,u*hex+v*.5,v*hex+u*.5)
  if(wall>4.625)return
  if(wall>2.982-edge)return true
  const p=Math.abs((a-cx)*cSeat+(b-cz)*sSeat),q=Math.abs((b-cz)*cSeat-(a-cx)*sSeat)
  return Math.max(p,p*.5+q*hex)<seat+edge
}

export function coolSeats({face,quad}){
  // 木口を見せた六角の箱。天端の六つの扇形に同じ向きの板が並ぶ。
  const h=.453
  const woods=[0xb28a6e,0xc49b7a,0xb48c6f,0xb17f5f,0xc79f7e,0xab8165,0xb88c6a,0xd2ad8e,0xbd9472]
  for(let k=0;k<6;k++){
    const a=seatAngle+k*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
    const point=(depth,width,height)=>[cx+c*depth-s*width,height,cz+s*depth+c*width]
    const side=(r,i,y)=>point(r,r*i/Math.sqrt(3),y)
    for(let j=0;j<8;j++){
      const d=seat*j/8,D=seat*(j+1)/8,tone=woods[(k*7+j*5+Math.floor(j/3))%woods.length]
      if(!j)face(point(0,0,h),side(D,1,h),side(D,-1,h),tone)
      else quad(side(d,-1,h),side(d,1,h),side(D,1,h),side(D,-1,h),tone)
    }
    const span=seat/Math.sqrt(3)
    // 十三枚の側板。境界に細い目地を描き足さずに木色の差を残す。
    for(let j=0;j<13;j++){
      const l=span*(j/6.5-1),r=span*((j+1)/6.5-1)
      quad(point(seat,l,.008),point(seat,l,h-.018),point(seat,r,h-.018),point(seat,r,.008),woods[(k*4+j*7)%woods.length])
    }
    quad(side(seat,-1,h-.018),side(seat,-1,h),side(seat,1,h),side(seat,1,h-.018),0xcba988)
  }

  // 入口側の2面を避けた壁際の腰掛け。壁の格子との間にすき間を残さない。
  for(let k=0;k<12;k++){
    const a=k*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
    const P=(u,y,r)=>[c*r-s*u,y,s*r+c*u]
    const half=r=>r*Math.tan(Math.PI/12)
    const floor=.011
    const l=half(3.436)
    face([0,floor,0],P(l,floor,3.436),P(-l,floor,3.436),0xcbc0ae)
    if(k===0||k===11)continue
    // 腰掛けの下。外の舗装が室内へ回り込まないよう壁まで敷く。
    quad(P(l,floor,3.436),P(half(4.21),floor,4.21),P(-half(4.21),floor,4.21),P(-l,floor,3.436),0xbfae99)
    const H=.426
    const at=(i,y,r)=>P(i*(half(r)-.06),y,r)
    const sections=[2.994,3.12,3.25,3.385]
    for(let j=0;j<3;j++){
      const r=sections[j],d=sections[j+1]
      quad(at(-1,H,r),at(1,H,r),at(1,H,d),at(-1,H,d),[0xc79364,0xbd8b61,0xba855c][j])
    }
    quad(at(-1,H,2.994),at(-1,H-.042,2.994),at(1,H-.042,2.994),at(1,H,2.994),0xab7652)
    quad(at(-1,H-.042,3.385),at(1,H-.042,3.385),at(1,H-.042,2.994),at(-1,H-.042,2.994),0x966344)
    // 柱の下にある三角の支持板。板の角を通路側へ出さない。
    for(const i of [-1,1]){
      const u=i*(l-.066),X=i*.775,d=.036
      const tip=v=>P(X+v,H-.028,2.998),toe=v=>P(X+v,.047,2.998)
      const high=v=>P(u+v,1.61,3.34),low=v=>P(u+v,.047,3.34)
      quad(tip(-d),tip(d),high(d),high(-d),0xca9c78)
      quad(toe(-d),toe(d),tip(d),tip(-d),0xa57454)
      for(const w of [-d,d])quad(toe(w),tip(w),high(w),low(w),0xb77d54)
    }
    if(k===3||k===9){
      const x=k===3?.418:-.433,y=1.028
      const Q=(u,v,d)=>P(x+u,y+v,d)
      quad(Q(-.128,-.087,3.373),Q(.128,-.087,3.373),Q(.128,.087,3.373),Q(-.128,.087,3.373),0xf2ede0)
      const rim=j=>Q(.112*Math.cos(Math.PI*j/10),.069*Math.sin(Math.PI*j/10),3.367)
      for(let j=0;j<20;j++)face(Q(0,0,3.367),rim(j),rim(j+1),0x218bba)
    }
  }
  // 室内から見た入口。正面に向かって左の柱間に掲示板がある。
  for(const sign of [-1,1]){
    const theta=sign<0?-Math.PI/6:0,c=Math.cos(theta),s=Math.sin(theta)
    const P=(u,y,r)=>[c*r-s*u,y,s*r+c*u]
    function slab(a,b,low,high,d,D,color){
      const x=Math.min(a,b),z=Math.max(a,b)
      quad(P(x,low,d),P(z,low,d),P(z,high,d),P(x,high,d),color)
      quad(P(x,low,D),P(x,high,D),P(z,high,D),P(z,low,D),color)
      for(const u of [x,z])quad(P(u,low,d),P(u,high,d),P(u,high,D),P(u,low,D),color)
      for(const h of [low,high])quad(P(x,h,d),P(x,h,D),P(z,h,D),P(z,h,d),color)
    }
    const span=.84
    slab(-sign*.179,sign*span,.047,2.83,3.465,3.48,0xa88265)
    slab(-sign*.195,sign*.847,.01,.135,3.353,3.484,0x785438)
    if(sign<0)slab(-.923,-.813,.02,3.18,3.243,3.39,0xab7d58)
    for(let j=0;j<9;j++){
      const u=sign*(j-.9)*.111
      slab(u-.018,u+.018,.124,2.94,3.38,3.46,0xb9845b)
    }
    if(sign<0){
      slab(-.789,-.208,1.126,1.537,3.352,3.378,0xf2ece4)
      // 画面上の行やロゴの判読は困難なため、掲示の帯と図の配置だけを示す。
      quad(P(-.748,1.45,3.349),P(-.249,1.45,3.349),P(-.249,1.47,3.349),P(-.748,1.47,3.349),0x836f61)
      quad(P(-.751,1.201,3.349),P(-.466,1.201,3.349),P(-.466,1.328,3.349),P(-.751,1.328,3.349),0xd5c9b4)
    }
    // 元の薄い側板の手前を室内材につなぐ。入口は高さに応じて外へ傾く。
    const U=sign*.145,V=sign*.178
    slab(U-.076,U+.076,.012,2.58,3.042,3.385,0xb68865)
    slab(-sign*.881,U,2.562,2.73,3.14,3.442,0x9d6a46)

    const d=(u,y,v)=>[u*cos15+sign*v*sin15,y,-u*sin15+sign*v*cos15]
    const a=d(2.939,.008,.594),b=d(4.466,.008,.910),q=d(4.467,2.556,.908),h=d(3.62,2.557,.753)
    quad(a,b,q,h,0xb18a6c)
    quad(a,h,d(3.669,2.556,.839),d(2.971,.008,.692),0xc19a79)
  }
  // 入口の敷居から中へは同じ色の薄い床。中央側の面とは辺で接続。
  for(const sign of [-1,1]){
    const a=sign<0?-Math.PI/6:0,c=Math.cos(a),s=Math.sin(a)
    const P=(u,r,y)=>[c*r-s*u,y,s*r+c*u]
    const v=r=>-sign*r*Math.tan(Math.PI/12)
    quad(P(v(3.436),3.436,.011),P(sign*3.436*Math.tan(Math.PI/12),3.436,.011),P(sign*4.39*Math.tan(Math.PI/12),4.39,.004),P(v(4.39),4.39,.004),0xcbc0ae)
  }
}
